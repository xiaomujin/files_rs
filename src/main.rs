mod auth;
mod config;
mod handlers;
mod models;
mod network;
mod response;
mod routes;
mod services;
mod tickets;
mod utils;

use std::net::{IpAddr, SocketAddr};

#[tokio::main]
async fn main() {
    tracing_subscriber::fmt().init();
    if let Err(e) = run().await {
        eprintln!("启动失败: {e}");
        std::process::exit(1);
    }
}

async fn run() -> std::io::Result<()> {
    if let Some(arg) = std::env::args_os().nth(1) {
        if arg == "--generate-token" {
            println!("{}", auth::generate_token());
            return Ok(());
        }
        return Err(std::io::Error::other("用法：LocalFiles [--generate-token]"));
    }
    let mut config = config::Config::load()?;
    let tls = network::load_tls(&config.tls)?;
    let network::Bound { first, second } = network::bind(&config.bind, config.port).await?;
    config.port = first.local_addr()?.port();
    config.listeners.push(first.local_addr()?.ip());
    if let Some(other) = &second {
        config.listeners.push(other.local_addr()?.ip());
    }
    let config = config::initialize(config);
    let service = routes::build_service(config);
    print_startup(config);
    if let Some(second) = second {
        network::serve(
            salvo::conn::JoinedAcceptor::new(first, second),
            tls,
            service,
        )
        .await
    } else {
        network::serve(first, tls, service).await
    }
}

fn print_startup(config: &config::Config) {
    let scheme = config.scheme();
    let port = config.port;
    let info = models::ServerInfo::local(config);
    let state = |enabled| if enabled { "已开启" } else { "已关闭" };
    println!(
        "LocalFiles {}  |  认证：{}  |  HTTPS：{}",
        env!("CARGO_PKG_VERSION"),
        state(config.auth.enabled),
        state(config.tls.enabled)
    );
    println!("存储目录：{}", config.storage_path.display());
    if config
        .listeners
        .iter()
        .any(|ip| ip.is_loopback() || ip.is_unspecified())
    {
        println!("本机访问：{scheme}://localhost:{port}");
    }
    for &ip in &config.listeners {
        let family = if ip.is_ipv4() { "IPv4" } else { "IPv6" };
        println!("{family} 监听：{}", SocketAddr::new(ip, port));
        if ip.is_unspecified() {
            let local: IpAddr = if ip.is_ipv4() {
                std::net::Ipv4Addr::LOCALHOST.into()
            } else {
                std::net::Ipv6Addr::LOCALHOST.into()
            };
            if !info.local_ips.contains(&local.to_string()) {
                println!("本机访问：{scheme}://{}", SocketAddr::new(local, port));
            }
        }
    }
    let mut global_ipv6 = false;
    for (ip, url) in info.local_ips.iter().zip(&info.urls) {
        let label = match ip.parse::<IpAddr>() {
            Ok(ip) if ip.is_loopback() => "本机访问",
            Ok(IpAddr::V6(ip)) if !ip.is_unique_local() => {
                global_ipv6 = true;
                "IPv6 全球单播（未验证公网可达性）"
            }
            _ => "局域网访问",
        };
        println!("{label}：{url}");
    }
    if !config.auth.enabled {
        eprintln!("警告：未开启认证，能连接服务的客户端均可读写文件，请检查防火墙及公网访问权限。");
        if global_ipv6 {
            eprintln!("警告：检测到全球单播 IPv6 地址，请确认是否允许公网访问。");
        }
    } else if !config.tls.enabled {
        eprintln!("警告：HTTP 明文传输，请勿通过不可信网络传递令牌。");
    }
    println!("服务启动成功，按 Ctrl+C 停止服务。");
}
