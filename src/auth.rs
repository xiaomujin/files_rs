use crate::config::Auth;
use crate::response::ApiResponse;
use salvo::http::{Method, header};
use salvo::prelude::*;
use subtle::ConstantTimeEq;

pub fn generate_token() -> String {
    rand::random::<[u8; 32]>()
        .iter()
        .map(|b| format!("{b:02x}"))
        .collect()
}

impl Auth {
    fn authorized(&self, req: &Request) -> bool {
        let mut values = req.headers().get_all(header::AUTHORIZATION).iter();
        let Some((scheme, token)) = values
            .next()
            .and_then(|v| v.to_str().ok())
            .and_then(|v| v.split_once(' '))
        else {
            return false;
        };
        values.next().is_none()
            && scheme.eq_ignore_ascii_case("Bearer")
            && bool::from(self.token.as_bytes().ct_eq(token.as_bytes()))
    }
}

pub fn unauthorized(res: &mut Response) {
    res.status_code(StatusCode::UNAUTHORIZED);
    res.headers_mut().insert(
        header::WWW_AUTHENTICATE,
        header::HeaderValue::from_static("Bearer"),
    );
    res.render(Json(ApiResponse::<()> {
        code: 401,
        message: "访问令牌无效或缺失".into(),
        data: None,
    }));
}

async fn ticket_file(req: &Request) -> Option<std::fs::File> {
    if !matches!(*req.method(), Method::GET | Method::HEAD) {
        return None;
    }
    let path = req.normalized_path()?;
    let segment = path.strip_prefix("/api/download/")?;
    if segment.is_empty() || segment.contains('/') {
        return None;
    }
    let ticket = req.query::<String>("ticket")?;
    let name = req.param::<String>("id")?;
    crate::utils::validate_filename(&name).ok()?;
    crate::tickets::open(
        &ticket,
        &crate::config::get_config().storage_path.join(name),
    )
    .await
}

#[handler]
impl Auth {
    async fn handle(
        &self,
        req: &mut Request,
        depot: &mut Depot,
        res: &mut Response,
        ctrl: &mut FlowCtrl,
    ) {
        res.headers_mut().insert(
            header::CACHE_CONTROL,
            header::HeaderValue::from_static("no-store"),
        );
        if req.normalized_path().as_deref() == Some("/api/auth/status") {
            if req.method() == salvo::http::Method::GET {
                res.render(Json(ApiResponse::ok(
                    serde_json::json!({"enabled": self.enabled}),
                )));
                ctrl.skip_rest();
            }
            return;
        }
        if self.enabled && !self.authorized(req) {
            if let Some(file) = ticket_file(req).await {
                depot.insert_typed(file);
                return;
            }
            unauthorized(res);
            ctrl.skip_rest();
        }
    }
}
