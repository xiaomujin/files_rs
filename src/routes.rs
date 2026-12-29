use crate::config::Config;
use crate::handlers::{
    delete_file, get_server_info, handle_download, handle_upload, issue_ticket, list_files,
    rename_file, serve_static_file,
};
use salvo::cors::{Any, Cors};
use salvo::http::request::SecureMaxSize;
use salvo::http::{Method, header};
use salvo::prelude::*;
use salvo::serve_static::StaticDir;
use std::time::Duration;

fn business_path(req: &Request, _: &Depot) -> bool {
    req.normalized_path()
        .is_some_and(|path| matches!(path.split('/').nth(1), Some("api" | "storage")))
}

pub fn build_service(config: &Config) -> Service {
    let cors = Cors::new()
        .allow_origin(Any)
        .allow_methods([
            Method::GET,
            Method::HEAD,
            Method::POST,
            Method::PUT,
            Method::DELETE,
            Method::OPTIONS,
        ])
        .allow_headers([header::HeaderName::from_static("*"), header::AUTHORIZATION])
        .expose_headers([
            header::CONTENT_DISPOSITION,
            header::CONTENT_LENGTH,
            header::CONTENT_RANGE,
            header::ACCEPT_RANGES,
            header::ETAG,
            header::LAST_MODIFIED,
        ])
        .max_age(Duration::from_secs(3600))
        .into_handler();

    // OPTIONS 预检可能不匹配任何路由，因此必须在服务层处理。
    Service::new(build_router(config))
        .hoop_when(cors, business_path)
        .hoop_when(config.auth.clone(), business_path)
}

fn build_router(config: &Config) -> Router {
    let api_router = Router::new()
        .push(Router::with_path("/serverInfo").get(get_server_info))
        .push(Router::with_path("/files").get(list_files))
        .push(
            Router::with_path("/upload")
                .hoop(SecureMaxSize(1024 * 1024 * 1024 * 10))
                .post(handle_upload),
        )
        .push(Router::with_path("/download-ticket/{id}").post(issue_ticket))
        .push(
            Router::with_path("/download/{id}")
                .hoop(isolate_files)
                .get(handle_download)
                .head(handle_download),
        )
        .push(Router::with_path("/files/{id}").delete(delete_file))
        .push(Router::with_path("/files/{id}").put(rename_file));

    Router::new()
        .push(Router::with_path("/api").push(api_router))
        .push(
            Router::with_path("/storage/{**path}")
                .hoop(isolate_files)
                .get(
                    StaticDir::new(config.storage_path.clone())
                        .disposition_type("attachment")
                        .auto_list(true)
                        .include_dot_files(false),
                ),
        )
        .push(Router::with_path("{*path}").get(serve_static_file))
}

// 目录列表仍可浏览；上传的文件默认下载，只有非主动媒体类型可内联。
#[handler]
async fn isolate_files(
    req: &mut Request,
    depot: &mut Depot,
    res: &mut Response,
    ctrl: &mut FlowCtrl,
) {
    use header::HeaderValue;
    ctrl.call_next(req, depot, res).await;
    let headers = res.headers_mut();
    headers.insert(
        header::X_CONTENT_TYPE_OPTIONS,
        HeaderValue::from_static("nosniff"),
    );
    headers.insert(header::CONTENT_SECURITY_POLICY, HeaderValue::from_static("sandbox; default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'"));
    headers.insert(
        header::REFERRER_POLICY,
        HeaderValue::from_static("no-referrer"),
    );
    let mime = headers
        .get(header::CONTENT_TYPE)
        .and_then(|h| h.to_str().ok())
        .and_then(|v| v.split(';').next());
    if matches!(
        mime,
        Some(
            "image/png"
                | "image/jpeg"
                | "image/gif"
                | "image/webp"
                | "image/avif"
                | "video/mp4"
                | "video/webm"
                | "audio/mpeg"
                | "audio/ogg"
                | "audio/wav"
        )
    ) {
        headers.insert(
            header::CONTENT_DISPOSITION,
            HeaderValue::from_static("inline"),
        );
    } else if headers.contains_key(header::CONTENT_DISPOSITION) {
        // 即使作为脚本子资源请求，也不能让浏览器按 JavaScript 等主动类型解析。
        headers.insert(
            header::CONTENT_TYPE,
            HeaderValue::from_static("application/octet-stream"),
        );
    }
}

#[cfg(test)]
mod tests {
    use super::*;
    use salvo::test::TestClient;

    const ORIGIN: &str = "https://client.example";

    #[tokio::test]
    async fn preflight_works_without_an_options_route() {
        let service = build_service(&Config::default());
        for (path, method) in [
            ("/api/upload", "POST"),
            ("/api/files/example.txt", "PUT"),
            ("/api/files/example.txt", "DELETE"),
            ("/storage/example.txt", "GET"),
        ] {
            let res = TestClient::options(format!("http://localhost{path}"))
                .add_header(header::ORIGIN, ORIGIN, true)
                .add_header(header::ACCESS_CONTROL_REQUEST_METHOD, method, true)
                .add_header(header::ACCESS_CONTROL_REQUEST_HEADERS, "x-custom", true)
                .send(&service)
                .await;
            assert_eq!(res.status_code, Some(StatusCode::NO_CONTENT), "{path}");
            let headers = res.headers();
            assert_eq!(headers[header::ACCESS_CONTROL_ALLOW_ORIGIN], "*");
            let allowed = headers[header::ACCESS_CONTROL_ALLOW_HEADERS]
                .to_str()
                .unwrap();
            assert!(allowed.contains('*') && allowed.contains("authorization"));
            assert_eq!(headers[header::ACCESS_CONTROL_MAX_AGE], "3600");
            assert!(!headers.contains_key(header::ACCESS_CONTROL_ALLOW_CREDENTIALS));
            let methods = headers[header::ACCESS_CONTROL_ALLOW_METHODS]
                .to_str()
                .unwrap();
            assert!(methods.split(',').any(|v| v.trim() == method));
        }
    }

    #[tokio::test]
    async fn auth_protects_data_but_not_status_or_preflight() {
        let token = crate::auth::generate_token();
        assert_eq!(token.len(), 64);
        let service = build_service(&Config {
            auth: crate::config::Auth {
                enabled: true,
                token: token.clone(),
            },
            storage_path: "static".into(),
            ..Config::default()
        });
        for path in [
            "/api/serverInfo",
            "/api/files",
            "/storage/index.html",
            "/storage/",
        ] {
            let res = TestClient::get(format!("http://localhost{path}"))
                .add_header(header::ORIGIN, ORIGIN, true)
                .add_header(header::AUTHORIZATION, "Bearer wrong", true)
                .send(&service)
                .await;
            assert_eq!(res.status_code, Some(StatusCode::UNAUTHORIZED), "{path}");
            assert_eq!(res.headers()[header::WWW_AUTHENTICATE], "Bearer");
            assert_eq!(res.headers()[header::ACCESS_CONTROL_ALLOW_ORIGIN], "*");
        }
        let res = TestClient::get("http://localhost/api/auth/status")
            .send(&service)
            .await;
        assert_eq!(res.status_code, Some(StatusCode::OK));
        let res = TestClient::options("http://localhost/api/upload")
            .add_header(header::ORIGIN, ORIGIN, true)
            .add_header(header::ACCESS_CONTROL_REQUEST_METHOD, "POST", true)
            .send(&service)
            .await;
        assert_eq!(res.status_code, Some(StatusCode::NO_CONTENT));
        let res = TestClient::get("http://localhost/storage/index.html")
            .add_header(header::AUTHORIZATION, format!("Bearer {token}"), true)
            .send(&service)
            .await;
        assert_eq!(res.status_code, Some(StatusCode::OK));
    }

    #[tokio::test]
    async fn only_storage_and_api_paths_get_cors_headers() {
        let service = build_service(&Config {
            storage_path: "static".into(),
            ..Config::default()
        });
        let res = TestClient::get("http://localhost/storage/index.html")
            .add_header(header::ORIGIN, ORIGIN, true)
            .send(&service)
            .await;
        assert_eq!(res.status_code, Some(StatusCode::OK));
        assert_eq!(res.headers()[header::ACCESS_CONTROL_ALLOW_ORIGIN], "*");
        assert_eq!(res.headers()[header::X_CONTENT_TYPE_OPTIONS], "nosniff");
        assert_eq!(
            res.headers()[header::CONTENT_TYPE],
            "application/octet-stream"
        );
        assert!(
            res.headers()[header::CONTENT_DISPOSITION]
                .to_str()
                .unwrap()
                .starts_with("attachment")
        );
        let exposed = res.headers()[header::ACCESS_CONTROL_EXPOSE_HEADERS]
            .to_str()
            .unwrap();
        assert!(exposed.contains("content-disposition"));
        assert!(exposed.contains("content-range"));

        for path in ["/", "/index.html", "/js/app.js", "/apiary", "/storage-old"] {
            let res = TestClient::get(format!("http://localhost{path}"))
                .add_header(header::ORIGIN, ORIGIN, true)
                .send(&service)
                .await;
            assert!(
                !res.headers()
                    .contains_key(header::ACCESS_CONTROL_ALLOW_ORIGIN),
                "{path}"
            );
        }
    }
}
