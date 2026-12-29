# LocalFiles

一个基于 Rust + Salvo 的本地文件管理服务，提供上传、下载、列表查看、重命名和删除功能，并内置一个原生前端页面用于直接在浏览器中管理文件。

> **升级提示**：新安装默认同时监听 IPv4 和 IPv6，认证和 HTTPS 默认关闭。已有 `bind: "0.0.0.0"` 仍只监听 IPv4。要启用双栈，请手动改成 `bind: "*"` 并重启。公网部署前请先配置随机令牌、可信 HTTPS 证书和入站防火墙规则，不要将未认证的实例暴露给不可信网络。

## 功能特性

- 文件上传（支持最大 10GB），自动处理重名文件
- 文件列表查看，按最新上传时间排序，返回文件大小与 MIME 类型
- 浏览器原生下载，支持 Range、HEAD 和 30 分钟临时下载凭证
- IPv4 / IPv6 单栈或双栈监听，展示访问地址并在浏览器本地生成二维码
- 可选 Bearer Token 认证和 Rustls HTTPS
- 文件重命名（带重名冲突保护）
- 文件删除
- 统一 API 响应格式，结构化错误码
- 原生前端界面，支持拖拽上传与多文件选择
- 上传进度显示
- 浅色 / 深色主题切换，跟随系统偏好并记住用户选择
- Toast 通知反馈
- 前端静态资源内嵌到二进制中，单文件部署
- 通过 `config.json5` 配置服务参数

## 技术栈

- Rust 2024 Edition
- [Salvo](https://salvo.rs/) Web 框架（含 CORS、静态文件服务）
- Tokio 异步运行时
- RustEmbed 静态资源嵌入
- JSON5 配置文件
- 原生 HTML / CSS / JavaScript 前端

## 项目结构

```text
src/
  config.rs              # 配置加载与 config.json5 管理
  main.rs                # 服务启动入口
  network.rs             # 同端口监听与 Rustls
  auth.rs                # 令牌校验与认证状态
  tickets.rs             # 下载凭证与文件版本校验
  routes.rs              # 路由装配与中间件配置
  response.rs            # 统一 API 响应与错误码定义
  handlers/
    files.rs             # 文件上传、下载、列表、删除、重命名
    frontend.rs          # 嵌入式前端资源服务
  models/
    files.rs             # 文件相关数据结构
  services/
    storage.rs           # 重名文件处理逻辑
  utils/
    filename.rs          # 文件名校验
static/
  index.html             # 前端页面入口
  css/app.css            # 前端样式（含浅色/深色主题）
  js/app.js              # 前端交互逻辑
  js/qrcode.js           # qrcode-generator 2.0.4（MIT，许可见文件头）
tests/smoke.py           # 使用临时目录的端到端测试
.github/workflows/
  rust.yml               # 日常格式检查、Clippy 与单元测试
  release.yml            # 标签校验、三平台构建测试与统一发布
```

## 运行要求

发布版只需解压可执行程序。源码构建需要支持 Rust 2024 Edition 的近期 Rust 工具链、Cargo 与本机 C 编译工具（Windows 使用 MSVC），不需要切换全局默认工具链。

## 本地运行

Windows 可直接运行 `LocalFiles.exe`。从源码启动：

```bash
cargo run --locked
```

启动后访问 `http://127.0.0.1:3000` 或 `http://[::1]:3000`。IPv6 地址在 URL 中必须加方括号。`0.0.0.0` 和 `::` 是监听通配地址，不是可分享的目标地址。

## 配置

程序读取可执行文件同目录的 `config.json5`。只在文件不存在时创建默认配置；旧配置缺少 `auth` 或 `tls` 时按关闭处理。也可以在首次启动前手动创建，避免在未设置认证时监听所有接口。修改后须重启。

```json5
{
    bind: "*",
    port: 3000,
    storage_path: "./uploads",
    auth: { enabled: false, token: "" },
    tls: { enabled: false, cert: "./cert.pem", key: "./key.pem" },
}
```

| `bind` | 监听范围 |
| --- | --- |
| `"*"` | 同端口 IPv4 + IPv6，只有系统不支持其中一种协议时才降级 |
| `"0.0.0.0"` / `"::"` | 分别只监听所有 IPv4 / IPv6 接口 |
| `"127.0.0.1"` / `"::1"` | 分别只监听本机 IPv4 / IPv6 回环 |
| 指定本机 IP | 仅监听指定地址，不自动扩大范围 |

`storage_path` 相对于**进程工作目录**，自动创建。建议使用专用绝对路径；不要把配置、密钥或程序放进共享目录。配置无法读取、语法或字段错误、认证开启但令牌不合格、端口冲突等均拒绝启动，不会以默认配置覆盖原文件。

### 认证与 HTTPS

1. 在终端运行 `LocalFiles.exe --generate-token`（从源码可用 `cargo run --locked -- --generate-token`）。命令只输出 64 个十六进制字符，不启动服务或改写配置。
2. 将结果填入 `auth.token` 并设 `auth.enabled: true`。令牌须为至少 32 个非空白可见 ASCII 字符。限制配置文件读取权限，不要将令牌放入 URL、二维码或版本库。持有者拥有完整文件操作权限。
3. 设 `tls.enabled: true`，提供 PEM 证书链（叶证书在前）和匹配的未加密 PEM 私钥。二者相对路径以**配置文件目录**为基准。证书或私钥无法加载、二者不匹配时拒绝启动，不会回退到 HTTP。同一端口只提供 HTTPS，没有 HTTP 跳转。客户端仍需校验证书有效期、信任链及访问域名/IP；二维码使用 IP，须有对应的 IP SAN。
4. 使用 `https://[IPv6地址]:3000` 或与证书匹配的主机名访问。内置页面默认将令牌保存在 `sessionStorage`，勾选记住后改用 `localStorage`。退出及收到 401 会清除当前页面使用的浏览器存储；退出不会使其他客户端上的固定令牌失效。轮换令牌需修改配置并重启，重启也会清空下载凭证。

如果本机回环可访问而外部设备无法访问，请分别核对网络是否有 IPv6 路由、Windows 防火墙及路由器入站规则。程序不更改防火墙。地址列表按实际监听展示私网 IPv4、IPv6 ULA、全球单播地址，过滤链路本地、组播和重复地址，必要时回退到本机回环。全球单播地址不代表公网一定可达。

## API 概览

除文件流外，业务 API 返回统一 JSON 格式：

```json
{
  "code": 0,
  "message": "ok",
  "data": {}
}
```

错误时 `code` 非零，`data` 为 `null`。

`GET /api/auth/status` 公开返回 `data.enabled`。开启认证后，除该接口、真正的跨域预检和有效临时下载链接外，访问 `/api`、`/storage` 及其子路径必须携带 `Authorization: Bearer <token>`。缺少或无效时返回 HTTP 401 和 `WWW-Authenticate: Bearer`。`GET /api/serverInfo` 返回 `version`、`local_ips`、`port` 和带协议的 `urls`。

### 获取文件列表

```http
GET /api/files
```

### 上传文件

```http
POST /api/upload
Content-Type: multipart/form-data
```

字段：`file`（最大 10GB）

### 下载文件

```http
GET /api/download/{id}
HEAD /api/download/{id}
POST /api/download-ticket/{id}
```

`id` 为 URL 编码后的单段文件名。直接 GET/HEAD 支持 `Range`。需要浏览器原生下载时，先携带 Bearer 令牌 POST 申请，再使用返回的 `data.url`（相对地址）下载，`data.expires_in` 固定为 1800 秒。未开启认证时无需申请，直接访问下载地址即可。

临时凭证只适用于指定文件版本的 GET/HEAD，30 分钟内可重复请求分段，超时不切断已开始的传输。删除、重命名、替换或重启后须重新申请。凭证仅保存在内存中，最多 128 个有效凭证，达到上限返回 HTTP 429（业务码 305）。临时链接仍属于敏感信息，请避免记录完整查询串，尤其是反向代理访问日志。

### 删除文件

```http
DELETE /api/files/{id}
```

### 重命名文件

```http
PUT /api/files/{id}
Content-Type: application/json
```

请求体：

```json
{
  "new_name": "example.txt"
}
```

### 错误码

| 范围 | 类别 | 示例 |
| --- | --- | --- |
| 100-199 | 通用错误 | 缺少参数、无效请求体、无效 Content-Type |
| 200-299 | 文件校验 | 文件名为空、包含非法字符、文件过大 |
| 300-399 | 文件操作 | 文件不存在、保存/删除/重命名/生成文件名失败 |

## 跨域访问（CORS）

**认证默认关闭。** 只要浏览器能连接到未认证的服务，任意来源的网页都可能读取、上传、重命名或删除文件。CORS 不代替身份认证。

- `/api` 和 `/storage` 及其子路径固定允许所有来源（`*`）跨域访问，不启用跨域凭据。内置首页、CSS 和 JavaScript 不返回跨域许可头。
- 预检允许 `GET`、`HEAD`、`POST`、`PUT`、`DELETE`、`OPTIONS`，请求头允许 `*` 且显式允许 `Authorization`，预检结果可缓存 3600 秒。各接口实际支持的方法仍由路由决定。
- 跨域脚本可读取响应中存在的 `Content-Disposition`、`Content-Length`、`Content-Range`、`Accept-Ranges`、`ETag` 和 `Last-Modified`。

## 前端说明

前端页面通过 `RustEmbed` 嵌入到服务二进制中：

- `/{*path}` 提供前端页面与静态资源
- `/storage/{**path}` 支持目录列表和文件访问；开启认证时需要请求头，浏览器地址栏不会自动附加令牌。仅允许指定图片、音频和视频类型内联，其余上传内容强制作为附件下载，并设置 `nosniff` 和沙箱 CSP。
- 地址二维码在浏览器本地生成，不包含令牌。页面使用系统字体，不依赖外部字体或二维码服务。

前端支持：

- 桌面双栏传输工作台，窄屏自动切换为单栏；可直接复制地址、切换 IP 或点击二维码放大
- 拖拽上传与多文件选择，显示批次进度、传输速度和预计剩余时间；取消未完成的请求不会删除已保存的文件
- 按文件名搜索，按时间、名称或大小排序，支持列表和紧凑网格
- 可见的 JPEG、PNG、WebP 文件（不超过 5 MiB）会按需读取原图，在本地生成小缩略图；其余文件显示类型图标
- 点击下载按钮下载，在更多菜单中重命名或删除
- 重命名弹窗校验
- 浅色 / 深色主题切换与本地持久化
- 跟随系统主题偏好
- Toast 通知

## 构建

开发检查：

```bash
cargo check --locked --all-targets
cargo test --locked
cargo fmt --all -- --check
cargo clippy --locked --all-targets -- -D warnings
```

发布构建：

```bash
cargo build --release --locked
```

使用 Python 3.10+ 标准库验证发布程序（Windows 文件名加 `.exe`）：

```bash
python tests/smoke.py target/release/LocalFiles
python tests/smoke.py target/release/LocalFiles --dual-stack --cert test-cert.pem --key test-key.pem
```

测试复制程序到临时目录，默认只使用回环地址；`--dual-stack` 会额外短暂开启受随机令牌保护的全接口监听。HTTPS 用例需要带 `127.0.0.1` IP SAN 的可信测试证书及对应私钥。自动化测试不验证真实公网可达性。

## 持续集成与发布

两个 GitHub Actions 工作流均使用 Rust Stable 和按目标平台区分的 Rust 缓存。编译、Clippy 和测试使用 `--locked`，目标平台为：

- Linux: `x86_64-unknown-linux-musl`
- Windows: `x86_64-pc-windows-msvc`
- macOS（仅 Apple Silicon）: `aarch64-apple-darwin`

**日常检查**（`.github/workflows/rust.yml`）：推送到 `master` 或向 `master` 提交、更新 PR 时触发。格式检查只在 Linux 上运行一次，三个平台分别运行 Clippy（警告视为错误）和单元测试。不构建发布版，不上传程序。同一分支或同一 PR 有新运行时，自动取消旧的检查。

**版本发布**（`.github/workflows/release.yml`）：推送匹配 `v*.*.*` 的标签时触发，不依赖日常 CI 的运行结果。

1. 核对标签必须为 `v` 加上 `Cargo.toml` 中的项目版本号，不匹配则停止。
2. 三个平台分别运行发布模式单元测试、编译可执行程序并执行 `tests/smoke.py`。通过后将对应程序暂存为 Actions 产物，保留 7 天。
3. 仅当三个平台全部成功，发布任务才会下载本次运行的产物，检查三个文件均存在且非空，再统一发布到 GitHub Release。只有该任务具有仓库内容写权限。

## 注意事项

- 文件名安全校验，禁止包含 `/`、`\`、`..`
- 上传重名文件时自动追加时间戳（`file_YYYYMMDD_HHMMSS.ext`），仍冲突则加计数器
- 单文件上传大小限制为 10GB

## License

MIT
