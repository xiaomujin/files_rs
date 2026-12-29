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

use salvo::prelude::*;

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
    let network::Bound { first, second } = network::bind(&config.bind, config.port).await?;
    config.port = first.local_addr()?.port();
    config.listeners.push(first.local_addr()?.ip());
    if let Some(other) = &second {
        config.listeners.push(other.local_addr()?.ip());
    }
    let service = routes::build_service(config::initialize(config));
    if let Some(second) = second {
        Server::new(salvo::conn::JoinedAcceptor::new(first, second))
            .serve(service)
            .await;
    } else {
        Server::new(first).serve(service).await;
    }
    Ok(())
}
