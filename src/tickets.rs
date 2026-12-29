//! 仅供下载接口的 GET / HEAD 使用。调用方先校验文件名，再拼接受信任的存储根目录。
//! 每次下载都返回独立打开并核验过的句柄，必须传给 NamedFileBuilder::file，不可按路径重开。

use rand::{TryRng, rngs::SysRng};
use same_file::Handle;
use std::collections::HashMap;
use std::fs::{File, OpenOptions};
use std::io;
use std::path::{Path, PathBuf};
use std::sync::{LazyLock, Mutex, Once};
use std::time::{Duration, Instant, SystemTime};

pub const EXPIRES_IN: u64 = 1800;
const TTL: Duration = Duration::from_secs(EXPIRES_IN);
// 每张有效凭证持有一个文件句柄，限制总数并给实际下载预留描述符。
const MAX_TICKETS: usize = 128;
static TICKETS: LazyLock<Mutex<Store>> = LazyLock::new(Mutex::default);
static CLEANER: Once = Once::new();

fn open_file(path: &Path) -> io::Result<File> {
    let mut options = OpenOptions::new();
    options.read(true);
    #[cfg(unix)]
    {
        use std::os::unix::fs::OpenOptionsExt;
        options.custom_flags(libc::O_NOFOLLOW | libc::O_NONBLOCK);
    }
    #[cfg(windows)]
    {
        use std::os::windows::fs::OpenOptionsExt;
        const FILE_FLAG_OPEN_REPARSE_POINT: u32 = 0x0020_0000;
        options.custom_flags(FILE_FLAG_OPEN_REPARSE_POINT);
    }
    let file = options.open(path)?;
    let metadata = file.metadata()?;
    #[cfg(windows)]
    {
        use std::os::windows::fs::MetadataExt;
        const FILE_ATTRIBUTE_REPARSE_POINT: u32 = 0x0400;
        if metadata.file_attributes() & FILE_ATTRIBUTE_REPARSE_POINT != 0 {
            return Err(io::ErrorKind::PermissionDenied.into());
        }
    }
    if !metadata.is_file() {
        return Err(io::ErrorKind::InvalidInput.into());
    }
    Ok(file)
}

/// 普通下载与凭证下载共用的打开策略，不跟随最后一段的符号链接。
pub async fn open_regular(path: &Path) -> io::Result<File> {
    let path = path.to_owned();
    tokio::task::spawn_blocking(move || open_file(&path)).await?
}

#[derive(PartialEq, Eq)]
struct Version {
    // 持有原件，避免删除后设备号/文件编号被新文件复用。
    identity: Handle,
    size: u64,
    modified: SystemTime,
    #[cfg(unix)]
    changed: (i64, i64),
}

impl Version {
    fn read(file: File) -> io::Result<Self> {
        #[cfg(unix)]
        use std::os::unix::fs::MetadataExt;
        let metadata = file.metadata()?;
        Ok(Self {
            identity: Handle::from_file(file)?,
            size: metadata.len(),
            modified: metadata.modified()?,
            #[cfg(unix)]
            changed: (metadata.ctime(), metadata.ctime_nsec()),
        })
    }
}

struct Ticket {
    path: PathBuf,
    version: Version,
    expires: Instant,
}

#[derive(Default)]
struct Store(HashMap<String, Ticket>);

impl Store {
    fn purge(&mut self, now: Instant) {
        self.0.retain(|_, ticket| ticket.expires > now);
    }

    fn insert(&mut self, path: PathBuf, version: Version, now: Instant) -> io::Result<String> {
        self.purge(now);
        if self.0.len() >= MAX_TICKETS {
            return Err(io::Error::new(
                io::ErrorKind::WouldBlock,
                "临时下载凭证已达上限",
            ));
        }
        let mut bytes = [0u8; 32];
        SysRng
            .try_fill_bytes(&mut bytes)
            .map_err(io::Error::other)?;
        let mut token = String::with_capacity(64);
        for byte in bytes {
            use std::fmt::Write;
            write!(&mut token, "{byte:02x}").expect("writing to a String cannot fail");
        }
        if self.0.contains_key(&token) {
            return Err(io::Error::other("请重新申请临时下载凭证"));
        }
        self.0.insert(
            token.clone(),
            Ticket {
                path,
                version,
                expires: now + TTL,
            },
        );
        Ok(token)
    }

    fn permits(&self, token: &str, path: &Path, now: Instant) -> bool {
        self.0
            .get(token)
            .is_some_and(|ticket| ticket.path == path && ticket.expires > now)
    }

    fn verify(
        &mut self,
        token: &str,
        path: &Path,
        version: Option<&Version>,
        now: Instant,
    ) -> bool {
        if !self.permits(token, path, now) {
            return false;
        }
        if version != Some(&self.0[token].version) {
            self.0.remove(token);
            return false;
        }
        true
    }

    fn revoke(&mut self, path: &Path) {
        self.0.retain(|_, ticket| ticket.path != path);
    }
}

/// 仅在通过长期令牌认证后签发。容量耗尽时返回 WouldBlock，不挤掉仍可续传的凭证。
pub async fn issue(path: &Path) -> io::Result<String> {
    CLEANER.call_once(|| {
        tokio::spawn(async {
            loop {
                tokio::time::sleep(Duration::from_secs(60)).await;
                TICKETS.lock().unwrap().purge(Instant::now());
            }
        });
    });
    let path = path.to_owned();
    tokio::task::spawn_blocking(move || {
        let version = Version::read(open_file(&path)?)?;
        TICKETS
            .lock()
            .unwrap()
            .insert(path, version, Instant::now())
    })
    .await?
}

/// 错误凭证不触发文件读取。文件打开期间可能发生撤销或过期，返回句柄前再次校验。
pub async fn open(token: &str, path: &Path) -> Option<File> {
    if token.len() != 64 || !TICKETS.lock().unwrap().permits(token, path, Instant::now()) {
        return None;
    }
    let path = path.to_owned();
    let token = token.to_owned();
    tokio::task::spawn_blocking(move || {
        let version = open_file(&path).and_then(Version::read).ok();
        if !TICKETS
            .lock()
            .unwrap()
            .verify(&token, &path, version.as_ref(), Instant::now())
        {
            return None;
        }
        // 复制的是本次独立打开的文件句柄，而非凭证持有的原件：并发 Range 不共享偏移。
        version?.identity.as_file().try_clone().ok()
    })
    .await
    .ok()?
}

/// 在删除、重命名或替换文件成功后调用；不影响已开始的传输。
pub fn revoke(path: &Path) {
    TICKETS.lock().unwrap().revoke(path);
}

#[cfg(test)]
mod tests {
    use super::*;
    use std::fs;
    use std::io::{Read, Seek, SeekFrom};

    struct Fixture(PathBuf);

    impl Fixture {
        fn new() -> Self {
            let root = std::env::temp_dir()
                .join(format!("localfiles-ticket-{:032x}", rand::random::<u128>()));
            fs::create_dir(&root).unwrap();
            fs::write(root.join("file"), b"abcdef").unwrap();
            Self(root)
        }
    }

    impl Drop for Fixture {
        fn drop(&mut self) {
            fs::remove_dir_all(&self.0).unwrap();
        }
    }

    #[tokio::test]
    async fn concurrent_downloads_have_independent_offsets_and_survive_revocation() {
        let dir = Fixture::new();
        let path = dir.0.join("file");
        let ticket = issue(&path).await.unwrap();
        assert_eq!(ticket.len(), 64);
        assert!(ticket.bytes().all(|b| b.is_ascii_hexdigit()));
        assert!(open(&ticket, &dir.0.join("other")).await.is_none());
        assert!(open(&"x".repeat(64), &path).await.is_none());
        let (first, second) = tokio::join!(open(&ticket, &path), open(&ticket, &path));
        let (mut first, mut second) = (first.unwrap(), second.unwrap());
        first.seek(SeekFrom::Start(3)).unwrap();
        revoke(&path);
        assert!(open(&ticket, &path).await.is_none());
        let mut buf = [0; 3];
        second.read_exact(&mut buf).unwrap();
        assert_eq!(&buf, b"abc");
        first.read_exact(&mut buf).unwrap();
        assert_eq!(&buf, b"def");
    }

    #[tokio::test]
    async fn changed_replaced_and_missing_files_fail_closed() {
        let dir = Fixture::new();
        let path = dir.0.join("file");
        assert!(open_regular(&dir.0).await.is_err());
        let ticket = issue(&path).await.unwrap();
        fs::write(&path, b"different").unwrap();
        assert!(open(&ticket, &path).await.is_none());

        let original_time = fs::metadata(&path).unwrap().modified().unwrap();
        let ticket = issue(&path).await.unwrap();
        fs::rename(&path, dir.0.join("old")).unwrap();
        fs::write(&path, b"123456789").unwrap();
        File::options()
            .write(true)
            .open(&path)
            .unwrap()
            .set_modified(original_time)
            .unwrap();
        assert!(open(&ticket, &path).await.is_none());
        let ticket = issue(&path).await.unwrap();
        fs::remove_file(&path).unwrap();
        assert!(open(&ticket, &path).await.is_none());
    }

    #[test]
    fn expiry_is_absolute_and_capacity_is_bounded() {
        let dir = Fixture::new();
        let path = dir.0.join("file");
        let mut store = Store::default();
        let now = Instant::now();
        let version = || Version::read(open_file(&path).unwrap()).unwrap();
        let token = store.insert(path.clone(), version(), now).unwrap();
        assert!(store.verify(
            &token,
            &path,
            Some(&version()),
            now + Duration::from_secs(1799)
        ));
        assert!(!store.verify(
            &token,
            &path,
            Some(&version()),
            now + Duration::from_secs(1800)
        ));
        for _ in 1..MAX_TICKETS {
            store.insert(path.clone(), version(), now).unwrap();
        }
        assert_eq!(
            store
                .insert(path.clone(), version(), now)
                .unwrap_err()
                .kind(),
            io::ErrorKind::WouldBlock
        );
        store.insert(path.clone(), version(), now + TTL).unwrap();
        assert_eq!(store.0.len(), 1);
    }

    #[cfg(unix)]
    #[tokio::test]
    async fn no_symlinks() {
        let dir = Fixture::new();
        let link = dir.0.join("link");
        std::os::unix::fs::symlink(dir.0.join("file"), &link).unwrap();
        assert!(open_regular(&link).await.is_err());
        assert!(issue(&link).await.is_err());
    }
}
