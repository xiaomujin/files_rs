use crate::config::Config;
use chrono::{DateTime, Utc};
use serde::{Deserialize, Serialize};
use std::net::{IpAddr, Ipv4Addr, Ipv6Addr, SocketAddr};
use std::path::Path;

#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct FileInfo {
    pub id: String,
    pub original_name: String,
    pub size: u64,
    pub content_type: String,
    pub created_at: DateTime<Utc>,
}

impl FileInfo {
    pub fn new(original_name: String, size: u64, content_type: String) -> Self {
        FileInfo {
            id: original_name.clone(),
            original_name,
            size,
            content_type,
            created_at: Utc::now(),
        }
    }

    pub fn from_path(path: &Path, metadata: &std::fs::Metadata) -> Self {
        let file_name = path
            .file_name()
            .map(|n| n.to_string_lossy().to_string())
            .unwrap_or_else(|| "unknown".to_string());

        let content_type = Self::guess_content_type(path);
        let created_at = metadata
            .created()
            .ok()
            .map(DateTime::<Utc>::from)
            .unwrap_or_else(Utc::now);

        FileInfo {
            id: file_name.clone(),
            original_name: file_name,
            size: metadata.len(),
            content_type,
            created_at,
        }
    }

    fn guess_content_type(path: &Path) -> String {
        match path.extension().and_then(|e| e.to_str()) {
            Some("txt") => "text/plain",
            Some("html") => "text/html",
            Some("css") => "text/css",
            Some("js") => "application/javascript",
            Some("json") => "application/json",
            Some("xml") => "application/xml",
            Some("pdf") => "application/pdf",
            Some("zip") => "application/zip",
            Some("jpg") | Some("jpeg") => "image/jpeg",
            Some("png") => "image/png",
            Some("gif") => "image/gif",
            Some("svg") => "image/svg+xml",
            Some("mp3") => "audio/mpeg",
            Some("mp4") => "video/mp4",
            Some("doc") => "application/msword",
            Some("docx") => {
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
            }
            Some("xls") => "application/vnd.ms-excel",
            Some("xlsx") => "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            _ => "application/octet-stream",
        }
        .to_string()
    }
}

#[derive(Debug, Serialize)]
pub struct FileListData {
    pub files: Vec<FileInfo>,
    pub total: usize,
}

impl FileListData {
    pub fn new(files: Vec<FileInfo>) -> Self {
        let total = files.len();
        FileListData { files, total }
    }
}

#[derive(Debug, Serialize)]
pub struct RenameData {
    pub new_name: String,
}

#[derive(Debug, Deserialize)]
pub struct RenameRequest {
    pub new_name: String,
}

#[derive(Debug, Serialize)]
pub struct ServerInfo {
    pub version: String,
    pub local_ips: Vec<String>,
    pub port: u16,
    pub urls: Vec<String>,
}

impl ServerInfo {
    pub fn local(config: &Config) -> Self {
        let interfaces = local_ip_address::list_afinet_netifas().unwrap_or_default();
        Self::from_addresses(config, interfaces.into_iter().map(|(_, ip)| ip))
    }

    fn from_addresses(config: &Config, interfaces: impl Iterator<Item = IpAddr>) -> Self {
        let mut ips: Vec<_> = interfaces
            .chain(config.listeners.iter().copied())
            .filter(|ip| {
                config.listeners.iter().any(|bind| {
                    bind == ip || (bind.is_unspecified() && bind.is_ipv4() == ip.is_ipv4())
                })
            })
            .filter(|ip| match ip {
                IpAddr::V4(v4) => v4.is_private(),
                IpAddr::V6(v6) => v6.is_unique_local() || v6.octets()[0] & 0xe0 == 0x20,
            })
            .collect();
        if ips.is_empty() {
            ips.extend(config.listeners.iter().filter_map(|ip| match ip {
                ip if ip.is_loopback() => Some(*ip),
                IpAddr::V4(v4) if v4.is_unspecified() => Some(Ipv4Addr::LOCALHOST.into()),
                IpAddr::V6(v6) if v6.is_unspecified() => Some(Ipv6Addr::LOCALHOST.into()),
                _ => None,
            }));
        }
        ips.sort_unstable_by_key(|ip| (matches!(ip, IpAddr::V6(v6) if !v6.is_unique_local()), *ip));
        ips.dedup();
        let port = config.port;
        let urls = ips
            .iter()
            .map(|ip| format!("{}://{}", config.scheme(), SocketAddr::new(*ip, port)))
            .collect();
        Self {
            version: env!("CARGO_PKG_VERSION").into(),
            local_ips: ips.iter().map(ToString::to_string).collect(),
            port,
            urls,
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn share_urls_follow_actual_listeners() {
        let mut cfg = Config {
            listeners: vec![Ipv4Addr::UNSPECIFIED.into(), Ipv6Addr::UNSPECIFIED.into()],
            ..Config::default()
        };
        let interfaces = || {
            [
                "2001:db8::1",
                "fd00::2",
                "192.168.0.1",
                "fd00::2",
                "ff02::1",
                "fe80::1",
                "::1",
            ]
            .into_iter()
            .map(|s| s.parse().unwrap())
        };
        assert_eq!(
            ServerInfo::from_addresses(&cfg, interfaces()).urls,
            [
                "http://192.168.0.1:3000",
                "http://[fd00::2]:3000",
                "http://[2001:db8::1]:3000"
            ]
        );
        cfg.listeners = vec![Ipv6Addr::LOCALHOST.into()];
        assert_eq!(
            ServerInfo::from_addresses(&cfg, interfaces()).urls,
            ["http://[::1]:3000"]
        );
    }
}
