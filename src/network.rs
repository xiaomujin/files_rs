use rustls::ServerConfig;
use salvo::conn::tcp::TcpAcceptor;
use salvo::conn::{Acceptor, IntoConfigStream, Listener, rustls::RustlsListener};
use salvo::prelude::{Server, Service};
use std::io;
use std::net::{IpAddr, Ipv4Addr, Ipv6Addr, SocketAddr};
use tokio::net::TcpSocket;

pub fn load_tls(tls: &crate::config::Tls) -> io::Result<Option<ServerConfig>> {
    use rustls::pki_types::{CertificateDer, PrivateKeyDer, pem::PemObject};
    if !tls.enabled {
        return Ok(None);
    }
    let certs = CertificateDer::pem_file_iter(&tls.cert)
        .map_err(|e| io::Error::other(format!("无法读取 TLS 证书：{e}")))?
        .collect::<Result<Vec<_>, _>>()
        .map_err(|_| io::Error::other("TLS 证书格式错误"))?;
    let key = PrivateKeyDer::from_pem_file(&tls.key)
        .map_err(|_| io::Error::other("无法读取 TLS 私钥或格式错误"))?;
    // 在监听前解析并检查叶证书与私钥，不能等到首次握手才发现错误。
    let mut config =
        ServerConfig::builder_with_provider(salvo::conn::rustls::default_crypto_provider())
            .with_safe_default_protocol_versions()
            .map_err(io::Error::other)?
            .with_no_client_auth()
            .with_single_cert(certs, key)
            .map_err(|e| io::Error::other(format!("TLS 证书或私钥无效：{e}")))?;
    config.alpn_protocols = vec![b"h2".to_vec(), b"http/1.1".to_vec()];
    Ok(Some(config))
}

// 复用已完成双栈绑定的监听器和已验证的配置，不重新打开端口或读取证书。
struct Ready<A>(A);
impl<A: Acceptor + Send> Listener for Ready<A> {
    type Acceptor = A;
    async fn try_bind(self) -> salvo::Result<A> {
        Ok(self.0)
    }
}

struct StaticTls(ServerConfig);
impl IntoConfigStream<ServerConfig> for StaticTls {
    type Stream = futures_util::stream::Iter<std::iter::Once<ServerConfig>>;
    fn into_stream(self) -> Self::Stream {
        futures_util::stream::iter(std::iter::once(self.0))
    }
}

pub async fn serve<A: Acceptor + Send + 'static>(
    acceptor: A,
    tls: Option<ServerConfig>,
    service: Service,
) -> io::Result<()>
where
    A::Stream: tokio::io::AsyncRead + tokio::io::AsyncWrite,
{
    if let Some(config) = tls {
        let secure = RustlsListener::new(StaticTls(config), Ready(acceptor))
            .try_bind()
            .await
            .map_err(io::Error::other)?;
        Server::new(secure).try_serve(service).await
    } else {
        Server::new(acceptor).try_serve(service).await
    }
}

pub struct Bound {
    pub first: TcpAcceptor,
    pub second: Option<TcpAcceptor>,
}

fn listen(addr: SocketAddr) -> io::Result<TcpAcceptor> {
    let socket = if addr.is_ipv6() {
        let socket = TcpSocket::new_v6()?;
        // 不依赖系统的双栈默认值，避免 IPv6 通配监听抢占 IPv4 端口。
        socket2::SockRef::from(&socket).set_only_v6(true)?;
        socket
    } else {
        TcpSocket::new_v4()?
    };
    #[cfg(unix)]
    socket.set_reuseaddr(true)?;
    #[cfg(windows)]
    socket2::SockRef::from(&socket).set_exclusive_address(true)?;
    socket.bind(addr)?;
    socket.listen(1024)?.try_into()
}

fn unsupported(error: &io::Error) -> bool {
    #[cfg(windows)]
    return matches!(error.raw_os_error(), Some(10047 | 10043));
    #[cfg(unix)]
    return matches!(
        error.raw_os_error(),
        Some(libc::EAFNOSUPPORT | libc::EPROTONOSUPPORT)
    );
    #[cfg(not(any(windows, unix)))]
    return error.kind() == io::ErrorKind::Unsupported;
}

pub async fn bind(host: &str, port: u16) -> io::Result<Bound> {
    let dual = host == "*";
    let ips = if dual {
        vec![
            IpAddr::V4(Ipv4Addr::UNSPECIFIED),
            IpAddr::V6(Ipv6Addr::UNSPECIFIED),
        ]
    } else {
        let host = host
            .strip_prefix('[')
            .and_then(|s| s.strip_suffix(']'))
            .unwrap_or(host);
        // 兼容原配置中的 localhost 或其他主机名，不扩展到所有接口。
        let addr = tokio::net::lookup_host((host, port))
            .await?
            .next()
            .ok_or_else(|| io::Error::other("bind 无法解析"))?;
        vec![addr.ip()]
    };
    let mut port = port;
    let mut bound = Vec::new();
    for ip in ips {
        let addr = SocketAddr::new(ip, port);
        match listen(addr) {
            Ok(listener) => {
                port = listener.local_addr()?.port();
                bound.push(listener);
            }
            Err(e) if dual && unsupported(&e) => {
                eprintln!("警告：系统不支持 {addr}，跳过该协议: {e}")
            }
            Err(e) => return Err(io::Error::new(e.kind(), format!("无法监听 {addr}: {e}"))),
        }
    }
    let mut bound = bound.into_iter();
    Ok(Bound {
        first: bound
            .next()
            .ok_or_else(|| io::Error::other("无可用的网络协议"))?,
        second: bound.next(),
    })
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn conflicts_and_permissions_never_trigger_fallback() {
        for kind in [
            io::ErrorKind::AddrInUse,
            io::ErrorKind::PermissionDenied,
            io::ErrorKind::AddrNotAvailable,
        ] {
            assert!(!unsupported(&io::Error::from(kind)));
        }
        #[cfg(windows)]
        assert!(unsupported(&io::Error::from_raw_os_error(10047)));
        #[cfg(unix)]
        assert!(unsupported(&io::Error::from_raw_os_error(
            libc::EAFNOSUPPORT
        )));
    }

    #[tokio::test]
    async fn explicit_binds_do_not_expand_or_hide_conflicts() {
        for host in ["127.0.0.1", "::1", "[::1]"] {
            if host.contains(':') && std::net::TcpListener::bind("[::1]:0").is_err() {
                continue;
            }
            let listener = bind(host, 0).await.unwrap();
            let addr = listener.first.local_addr().unwrap();
            assert!(listener.second.is_none() && addr.ip().is_loopback());
            assert!(bind(host, addr.port()).await.is_err());
        }
    }

    #[tokio::test]
    async fn dual_stack_reuses_the_assigned_port() {
        let listeners = bind("*", 0).await.unwrap();
        if let Some(second) = listeners.second {
            let first = listeners.first.local_addr().unwrap();
            let second = second.local_addr().unwrap();
            assert!(first.is_ipv4() && second.is_ipv6());
            assert_eq!(first.port(), second.port());
        }
    }
}
