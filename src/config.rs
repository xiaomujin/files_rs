use serde::Deserialize;
use std::io::{self, Write};
use std::path::{Path, PathBuf};

#[derive(Clone, Default, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Auth {
    pub enabled: bool,
    #[serde(default)]
    pub token: String,
}

#[derive(Clone, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct Tls {
    pub enabled: bool,
    #[serde(default = "default_cert")]
    pub cert: PathBuf,
    #[serde(default = "default_key")]
    pub key: PathBuf,
}

fn default_cert() -> PathBuf {
    "./cert.pem".into()
}
fn default_key() -> PathBuf {
    "./key.pem".into()
}

impl Default for Tls {
    fn default() -> Self {
        Self {
            enabled: false,
            cert: default_cert(),
            key: default_key(),
        }
    }
}

#[derive(Clone, Deserialize)]
#[serde(default, deny_unknown_fields)]
pub struct Config {
    pub bind: String,
    pub port: u16,
    pub storage_path: PathBuf,
    pub auth: Auth,
    pub tls: Tls,
    #[serde(skip)]
    pub listeners: Vec<std::net::IpAddr>,
}

impl Default for Config {
    fn default() -> Self {
        Self {
            bind: "*".into(),
            port: 3000,
            storage_path: "./uploads".into(),
            auth: Auth::default(),
            tls: Tls::default(),
            listeners: Vec::new(),
        }
    }
}

const TEMPLATE: &str = r#"{
    // * 双栈，0.0.0.0 仅 IPv4，:: 仅 IPv6，也可指定单个本机地址
    bind: "*",
    port: 3000,
    // 相对路径基于工作目录
    storage_path: "./uploads",
    // 运行 LocalFiles --generate-token 获取随机令牌，开启后请使用 HTTPS
    auth: { enabled: false, token: "" },
    // HTTPS 证书和私钥相对于本配置文件所在目录
    tls: { enabled: false, cert: "./cert.pem", key: "./key.pem" },
}
"#;

impl Config {
    pub fn scheme(&self) -> &'static str {
        if self.tls.enabled { "https" } else { "http" }
    }

    pub fn load() -> io::Result<Self> {
        let path = std::env::current_exe()?.with_file_name("config.json5");
        let mut config = Self::read_or_create(&path)?;
        std::fs::create_dir_all(&config.storage_path)?;
        let root = config.storage_path.canonicalize()?;
        if path.canonicalize()?.starts_with(&root) {
            return Err(io::Error::other("存储目录不能包含服务配置文件"));
        }
        if config.tls.enabled {
            let dir = path
                .parent()
                .ok_or_else(|| io::Error::other("配置目录不存在"))?;
            config.tls.cert = dir.join(&config.tls.cert);
            config.tls.key = dir.join(&config.tls.key);
            if config
                .tls
                .key
                .canonicalize()
                .map_err(|e| io::Error::other(format!("无法读取 TLS 私钥: {e}")))?
                .starts_with(&root)
            {
                return Err(io::Error::other("存储目录不能包含 TLS 私钥"));
            }
        }
        Ok(config)
    }

    fn read_or_create(path: &Path) -> io::Result<Self> {
        let content = match std::fs::read_to_string(path) {
            Ok(text) => text,
            Err(e) if e.kind() == io::ErrorKind::NotFound => {
                std::fs::File::create_new(path)?.write_all(TEMPLATE.as_bytes())?;
                println!("已创建默认配置文件: {}", path.display());
                TEMPLATE.to_owned()
            }
            Err(e) => return Err(e),
        };
        // 解析错误可能包含敏感配置内容，不能将原文写入日志。
        let config: Self = json5::from_str(&content).map_err(|_| {
            io::Error::new(
                io::ErrorKind::InvalidData,
                format!("配置文件格式或字段错误: {}", path.display()),
            )
        })?;
        if config.storage_path.as_os_str().is_empty() {
            return Err(io::Error::other("storage_path 不能为空"));
        }
        if config.auth.enabled
            && (config.auth.token.len() < 32
                || !config.auth.token.bytes().all(|b| b.is_ascii_graphic()))
        {
            return Err(io::Error::other(
                "auth.token 至少需要 32 个不含空格的可见 ASCII 字符",
            ));
        }
        Ok(config)
    }
}

static CONFIG: std::sync::OnceLock<Config> = std::sync::OnceLock::new();

pub fn initialize(config: Config) -> &'static Config {
    CONFIG.get_or_init(|| config)
}

pub fn get_config() -> &'static Config {
    CONFIG.get().expect("启动时应完成配置初始化")
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn default_and_legacy_bind() {
        let config: Config = json5::from_str(TEMPLATE).unwrap();
        assert_eq!(config.bind, "*");
        let old: Config = json5::from_str("{ bind: '0.0.0.0' }").unwrap();
        assert_eq!(old.bind, "0.0.0.0");
        assert_eq!(old.port, 3000);
        assert!(!old.auth.enabled && !old.tls.enabled);
        assert_eq!(old.scheme(), "http");
    }

    #[test]
    fn missing_config_is_created_once_and_bad_settings_are_preserved() {
        let dir =
            std::env::temp_dir().join(format!("localfiles-config-{:032x}", rand::random::<u128>()));
        std::fs::create_dir(&dir).unwrap();
        let path = dir.join("config.json5");
        let cfg = Config::read_or_create(&path).unwrap();
        assert_eq!(cfg.bind, "*");
        assert!(!cfg.auth.enabled && !cfg.tls.enabled);
        for bad in [
            "{invalid",
            "{auth:{enabled:true,token:'short'}}",
            "{tls:{enable:true}}",
        ] {
            std::fs::write(&path, bad).unwrap();
            assert!(Config::read_or_create(&path).is_err());
            assert_eq!(std::fs::read_to_string(&path).unwrap(), bad);
        }
        std::fs::remove_file(&path).unwrap();
        std::fs::remove_dir(dir).unwrap();
    }
}
