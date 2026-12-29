# LocalFiles

LocalFiles 是一个用 Rust 和 [Salvo](https://salvo.rs/) 编写的文件共享服务。在电脑上运行一个可执行文件，其他设备就能通过浏览器收发和管理文件，无需安装客户端。

- **传输**：拖放或批量选择文件，查看进度、速度和预计剩余时间。重名文件自动改名，不覆盖原文件。
- **管理**：按文件名搜索，按时间、名称或大小排序，在列表和紧凑网格间切换。点击 `…` 重命名或删除文件。
- **共享**：支持 IPv4 / IPv6，二维码在浏览器本地生成，不包含访问令牌。界面支持中英文和明暗主题。

## 快速开始

> **默认监听所有 IPv4 和 IPv6 接口，认证和 HTTPS 均关闭。** 能连接服务的用户或网页都可能读写、删除文件。请勿直接暴露到公网。
>
> 只在本机使用？首次启动前，在程序同目录创建 `config.json5`，写入 `{ bind: "127.0.0.1" }`。

1. 从 [GitHub Releases](https://github.com/xiaomujin/files_rs/releases) 下载对应平台的可执行文件，在文件所在目录运行：

   | 平台 | 启动命令 |
   | --- | --- |
   | Windows x64（PowerShell） | `.\LocalFiles-x86_64-pc-windows-msvc.exe` |
   | Linux x64（musl） | `chmod +x LocalFiles-x86_64-unknown-linux-musl && ./LocalFiles-x86_64-unknown-linux-musl` |
   | macOS（Apple Silicon） | `chmod +x LocalFiles-aarch64-apple-darwin && ./LocalFiles-aarch64-apple-darwin` |

2. 本机打开 <http://127.0.0.1:3000> 或 `http://[::1]:3000`。同一局域网的其他设备可扫描页面上的二维码，或打开控制台显示的局域网地址。
3. 按 `Ctrl+C` 停止服务。若其他设备无法连接，检查监听地址、网络和防火墙；`127.0.0.1` 和 `::1` 只能在本机访问。

## 配置与安全

程序在**可执行文件所在目录**读取 `config.json5`，文件不存在时才创建以下默认配置。修改后需重启。

```json5
{
  bind: "*",
  port: 3000,
  storage_path: "./uploads",
  auth: { enabled: false, token: "" },
  tls: { enabled: false, cert: "./cert.pem", key: "./key.pem" },
}
```

- **监听地址**：`"*"` 同端口监听 IPv4 和 IPv6；`"0.0.0.0"` 仅 IPv4，`"::"` 仅 IPv6，也可指定本机 IP。旧配置不会自动升级，启用双栈需手动改为 `"*"`。
- **共享目录**：`storage_path` 相对于**启动时的工作目录**，不存在时自动创建。建议使用专用绝对路径，配置文件和私钥必须放在共享目录外。
- **访问令牌**：运行可执行文件时加 `--generate-token`，只生成随机令牌，不启动服务或修改配置。将输出填入 `auth.token`，设 `auth.enabled` 为 `true`。自定义令牌至少需要 32 个不含空格的可见 ASCII 字符。持有令牌即可管理所有文件，勿将其写入 URL 或提交到仓库。
- **HTTPS**：设 `tls.enabled` 为 `true`，提供 PEM 证书链和匹配的未加密私钥。相对路径以**配置文件所在目录**为准。启用后同一端口只接受 HTTPS，证书或私钥加载失败不会回退到 HTTP。

通过不可信网络访问时，请同时启用认证和可信 HTTPS，并用防火墙限制来源。扫码使用 IP 地址访问时，证书也要涵盖该 IP。

## API 速查

开启认证后，访问 `/api` 和 `/storage` 需携带 `Authorization: Bearer <token>`，认证状态接口、跨域预检和有效临时下载链接除外。两条路径均允许任意来源跨域访问（CORS），不启用跨域凭据。

| 方法 | 路径 | 说明 |
| --- | --- | --- |
| `GET` | `/api/auth/status` | 查询是否开启认证：`data.enabled` |
| `GET` | `/api/serverInfo` | 查看版本、IP、端口和访问地址 |
| `GET` | `/api/files` | 获取文件列表和总数 |
| `POST` | `/api/upload` | `multipart/form-data`，字段 `file`，每次请求上限 10 GiB |
| `GET` / `HEAD` | `/api/download/{id}` | 下载或查询文件信息，支持 `Range` |
| `POST` | `/api/download-ticket/{id}` | 获取临时下载地址 `data.url` |
| `PUT` | `/api/files/{id}` | 重命名，JSON 请求体：`{"new_name":"example.txt"}` |
| `DELETE` | `/api/files/{id}` | 删除文件 |

`{id}` 是经过 URL 编码的文件名。JSON 响应包含 `code`、`message`、`data`，`code: 0` 表示成功。认证失败返回 HTTP 401。

开启认证时，临时下载链接仅对指定文件版本有效，**30 分钟**内可重复分段下载。删除、重命名、替换文件或重启服务后需重新申请。最多同时保留 128 个凭证，超限返回 HTTP 429。请勿公开链接或记录完整查询串。

## 开发与发布

源码构建需要支持 Rust 2024 Edition 的稳定版工具链、Cargo 和本机 C 编译工具。发布程序内嵌前端，无需单独构建网页。

```bash
cargo run --locked            # 从源码启动
cargo test --locked           # 单元测试
cargo build --release --locked
python tests/smoke.py target/release/LocalFiles  # Python 3.10+，Windows 程序名加 .exe
```

[日常 CI](.github/workflows/rust.yml) 在推送到 `master` 或向其提交 PR 时运行格式检查、Clippy 和三平台单元测试。[发布工作流](.github/workflows/release.yml) 在推送 `v*.*.*` 标签时核对版本，三个平台的测试、构建和冒烟检查全部通过后统一发布。

## 许可证

MIT
