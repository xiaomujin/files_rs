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
#[serde(default, deny_unknown_fields)]
pub struct Config {
    pub bind: String,
    pub port: u16,
    pub storage_path: PathBuf,
    pub auth: Auth,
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
}
"#;

impl Config {
    pub fn load() -> io::Result<Self> {
        let path = std::env::current_exe()?.with_file_name("config.json5");
        let config = Self::read_or_create(&path)?;
        std::fs::create_dir_all(&config.storage_path)?;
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
    }
}
