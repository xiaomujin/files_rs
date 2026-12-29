use salvo::conn::tcp::TcpAcceptor;
use std::io;
use std::net::{IpAddr, Ipv4Addr, Ipv6Addr, SocketAddr};
use tokio::net::TcpSocket;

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

    #[tokio::test]
    async fn explicit_binds_do_not_expand_or_hide_conflicts() {
        for host in ["127.0.0.1", "::1", "[::1]"] {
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
