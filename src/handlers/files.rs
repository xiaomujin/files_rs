use crate::config::get_config;
use crate::models::{FileInfo, FileListData, RenameData, RenameRequest, ServerInfo};
use crate::response::{ApiError, ApiResponse};
use crate::services::generate_unique_filename;
use crate::tickets;
use crate::utils::validate_filename;
use salvo::fs::NamedFile;
use salvo::http::ParseError;
use salvo::prelude::*;

#[handler]
pub async fn handle_upload(req: &mut Request) -> Result<ApiResponse<FileInfo>, ApiError> {
    let config = get_config();

    let (temp_path, original_name, content_type, size) = match req.try_file("file").await {
        Ok(Some(file)) => (
            file.path().clone(),
            file.name().unwrap_or("unknown").to_string(),
            file.content_type()
                .map(|mime| mime.to_string())
                .unwrap_or_else(|| "application/octet-stream".to_string()),
            file.size(),
        ),
        Ok(None) => return Err(ApiError::MissingParam),
        Err(ParseError::PayloadTooLarge) => return Err(ApiError::FileTooLarge),
        Err(
            ParseError::InvalidContentType | ParseError::NotMultipart | ParseError::NotFormData,
        ) => {
            return Err(ApiError::InvalidContentType);
        }
        Err(e) => return Err(ApiError::InvalidBody(e.to_string())),
    };

    validate_filename(&original_name)?;
    let unique_name = generate_unique_filename(&config.storage_path, &original_name)
        .await
        .map_err(|e| ApiError::GenerateNameFailed(e.to_string()))?;

    let file_path = config.storage_path.join(&unique_name);

    // 原子创建目标，重名竞争或已有链接均不能覆盖现有文件。
    let mut source = tokio::fs::File::open(temp_path)
        .await
        .map_err(|e| ApiError::SaveFailed(e.to_string()))?;
    let mut dest = tokio::fs::File::create_new(&file_path)
        .await
        .map_err(|e| ApiError::SaveFailed(e.to_string()))?;
    use tokio::io::AsyncWriteExt;
    let copied = async {
        tokio::io::copy(&mut source, &mut dest).await?;
        dest.flush().await
    }
    .await;
    if let Err(e) = copied {
        drop(dest);
        let _ = tokio::fs::remove_file(&file_path).await;
        return Err(ApiError::SaveFailed(e.to_string()));
    }

    let file_info = FileInfo::new(unique_name, size, content_type);
    Ok(ApiResponse::ok(file_info))
}

#[handler]
pub async fn issue_ticket(
    req: &mut Request,
    res: &mut Response,
) -> Result<ApiResponse<serde_json::Value>, ApiError> {
    let config = get_config();
    let name = req.param::<String>("id").ok_or(ApiError::MissingParam)?;
    validate_filename(&name)?;
    let path = config.storage_path.join(&name);
    const SEGMENT: &percent_encoding::AsciiSet = &percent_encoding::NON_ALPHANUMERIC
        .remove(b'.')
        .remove(b'-')
        .remove(b'_')
        .remove(b'~');
    let encoded = percent_encoding::utf8_percent_encode(&name, SEGMENT);
    let mut url = format!("/api/download/{encoded}");
    if config.auth.enabled {
        let token = tickets::issue(&path).await.map_err(|e| {
            if e.kind() == std::io::ErrorKind::WouldBlock {
                res.status_code(StatusCode::TOO_MANY_REQUESTS);
                ApiError::TicketLimit
            } else {
                ApiError::FileNotFound
            }
        })?;
        url.push_str("?ticket=");
        url.push_str(&token);
    }
    Ok(ApiResponse::ok(
        serde_json::json!({"url":url,"expires_in":config.auth.enabled.then_some(tickets::EXPIRES_IN)}),
    ))
}

#[handler]
pub async fn handle_download(
    req: &mut Request,
    depot: &mut Depot,
    res: &mut Response,
) -> Result<(), ApiError> {
    let config = get_config();

    let file_name: String = req.param("id").ok_or(ApiError::MissingParam)?;
    validate_filename(&file_name)?;

    let file_path = config.storage_path.join(&file_name);
    let handle = match depot.remove_typed::<std::fs::File>() {
        Ok(file) => file,
        Err(_) => tickets::open_regular(&file_path)
            .await
            .map_err(|_| ApiError::FileNotFound)?,
    };

    let file = NamedFile::builder(&file_path)
        .file(handle)
        .attached_name(file_name)
        .content_type("application/octet-stream".parse().unwrap())
        .build()
        .await
        .map_err(|e| ApiError::SaveFailed(e.to_string()))?;

    file.send_with_method(req.method(), req.headers(), res)
        .await;
    Ok(())
}

#[handler]
pub async fn list_files() -> Result<ApiResponse<FileListData>, ApiError> {
    let config = get_config();
    let mut files = Vec::new();

    let storage_path = &config.storage_path;
    if !tokio::fs::try_exists(storage_path).await.unwrap_or(false) {
        return Ok(ApiResponse::ok(FileListData::new(files)));
    }

    if let Ok(mut entries) = tokio::fs::read_dir(storage_path).await {
        while let Ok(Some(entry)) = entries.next_entry().await {
            let path = entry.path();
            let metadata = match entry.metadata().await {
                Ok(metadata) => metadata,
                Err(_) => continue,
            };

            if !metadata.is_file() {
                continue;
            }

            let file_info = FileInfo::from_path(&path, &metadata);
            files.push(file_info);
        }
    }

    files.sort_by_key(|file| std::cmp::Reverse(file.created_at));
    Ok(ApiResponse::ok(FileListData::new(files)))
}

#[handler]
pub async fn delete_file(req: &mut Request) -> Result<ApiResponse<()>, ApiError> {
    let config = get_config();

    let file_name: String = req.param("id").ok_or(ApiError::MissingParam)?;
    validate_filename(&file_name)?;

    let file_path = config.storage_path.join(&file_name);
    if !tokio::fs::try_exists(&file_path).await.unwrap_or(false) {
        return Err(ApiError::FileNotFound);
    }

    tokio::fs::remove_file(&file_path)
        .await
        .map_err(|e| ApiError::DeleteFailed(e.to_string()))?;
    tickets::revoke(&file_path);

    Ok(ApiResponse::ok_empty())
}

#[handler]
pub async fn rename_file(req: &mut Request) -> Result<ApiResponse<RenameData>, ApiError> {
    let config = get_config();

    let old_name: String = req.param("id").ok_or(ApiError::MissingParam)?;
    validate_filename(&old_name)?;

    let rename_request: RenameRequest = req
        .parse_json()
        .await
        .map_err(|e| ApiError::InvalidBody(e.to_string()))?;

    let new_name = rename_request.new_name.trim().to_string();
    validate_filename(&new_name)?;

    let old_path = config.storage_path.join(&old_name);
    if !tokio::fs::symlink_metadata(&old_path)
        .await
        .is_ok_and(|m| m.is_file())
    {
        return Err(ApiError::FileNotFound);
    }

    let unique_new_name = generate_unique_filename(&config.storage_path, &new_name)
        .await
        .map_err(|e| ApiError::GenerateNameFailed(e.to_string()))?;
    let new_path = config.storage_path.join(&unique_new_name);

    tokio::fs::rename(&old_path, &new_path)
        .await
        .map_err(|e| ApiError::RenameFailed(e.to_string()))?;
    tickets::revoke(&old_path);

    Ok(ApiResponse::ok(RenameData {
        new_name: unique_new_name,
    }))
}

#[handler]
pub async fn get_server_info() -> Result<ApiResponse<ServerInfo>, ApiError> {
    Ok(ApiResponse::ok(ServerInfo::local(get_config())))
}
