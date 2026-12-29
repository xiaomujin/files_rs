const API_BASE = '/api';
const THEME_STORAGE_KEY = 'theme';
const THEME_LIGHT = 'light';
const THEME_DARK = 'dark';
const LANG_STORAGE_KEY = 'lang';
const TOKEN_KEY = 'localfiles.token';

/* ==============================================
   I18N
   ============================================== */

const I18N = {
    en: {
        // nav
        'nav.theme': 'Switch theme',
        'nav.lang': '切换语言',
        'auth.title': 'Protected files',
        'auth.label': 'Access token',
        'auth.remember': 'Remember on this device',
        'auth.enter': 'Open files',
        'auth.logout': 'Sign out',
        'auth.retry': 'Retry',
        'auth.warning': 'Unencrypted connection. Only continue on a trusted network.',
        'auth.invalid': 'Invalid or expired token. Please enter a valid token.',
        'auth.failed': 'Unable to verify access. Check the server and try again.',
        'auth.storage': 'Browser storage unavailable. Sign in again after reloading.',
        'nav.online': 'Online',
        'nav.offline': 'Disconnected',
        // server
        'server.copy': 'Copy',
        'server.qr': 'Enlarge QR code',
        'server.connect': 'Connect another device',
        'server.hint': 'Scan on the same network to open the library',
        'server.local': 'Local address',
        'server.localHint': 'Only accessible on this device',
        'server.globalHint': 'Global IPv6 address · Reachability not verified',
        'server.ipv4': 'IPv4 · LAN',
        'server.ula': 'IPv6 · Private (ULA)',
        'server.global': 'IPv6 · Global unicast',
        'server.loopback4': 'IPv4 · This device only',
        'server.loopback6': 'IPv6 · This device only',
        // upload
        'upload.title': 'Transfer files',
        'upload.choose': 'Choose files',
        'upload.choosing': 'Uploading...',
        'upload.drop': 'Drop files here',
        'upload.hint': 'Select multiple files · Up to 10 GB each',
        'upload.uploading': 'Uploading',
        'upload.cancel': 'Cancel pending uploads',
        'upload.cancelled': 'Upload cancelled',
        'upload.remaining': '{n}s left',
        'upload.saving': 'Saving…',
        // library
        'library.title': 'Library',
        'library.search': 'Find files',
        'library.grid': 'Compact grid',
        'library.sort': 'Sort files',
        'library.recent': 'Newest first',
        'library.oldest': 'Oldest first',
        'library.name': 'Name',
        'library.size': 'Largest first',
        'library.noMatch': 'No matching files',
        'library.tryAgain': 'Try another filename',
        'library.refresh': 'Refresh',
        'library.loading': 'Loading...',
        'library.empty_title': 'No files yet',
        'library.empty_text': 'Upload your first file to get started',
        'library.files_count': '{n} files',
        'library.one': '1 file',
        'modal.close': 'Close',
        // modal common
        'modal.cancel': 'cancel',
        'modal.confirm': 'Confirm',
        'modal.saving': 'Saving...',
        // delete modal
        'modal.delete_title': 'delete file',
        'modal.delete_msg': 'are you sure you want to delete',
        'modal.delete_hint': 'this action cannot be undone.',
        'modal.delete': 'delete',
        'modal.deleting': 'deleting...',
        // rename modal
        'modal.rename_title': 'rename file',
        'modal.rename_placeholder': 'enter new name',
        'modal.rename_hint': 'cannot contain / \\ or ..',
        // qr modal
        'modal.qr_title': 'scan to access',
        // toast
        'toast.copied': 'Copied to clipboard',
        'toast.copy_failed': 'Copy failed',
        'toast.upload_success': 'Uploaded {name}',
        'toast.upload_failed': 'Upload failed',
        'toast.network_error': 'Network error',
        'toast.download_success': 'Download requested: {name}',
        'toast.download_failed': 'Download failed',
        'toast.delete_success': 'Deleted {name}',
        'toast.delete_failed': 'Delete failed',
        'toast.rename_success': 'Renamed successfully',
        'toast.rename_failed': 'Rename failed',
        'toast.invalid_id': 'Invalid file ID',
        'toast.invalid_filename': 'Invalid filename',
        'toast.upload_wait': 'Upload in progress, please wait',
        'toast.load_failed': 'Failed to load: {msg}',
        // validation
        'validation.enter_filename': 'Please enter a filename',
        'validation.invalid_chars': 'Cannot contain / \\ or ..',
        'validation.same_name': 'Please enter a different name',
        // date
        'date.yesterday': 'Yesterday',
        // footer
        'footer.secure': 'HTTPS enabled',
        'footer.insecure': 'HTTP · Not encrypted',
        'footer.protected': 'Token required',
        'footer.public': 'Authentication off',
        // file card
        'card.download': 'Download',
        'card.rename': 'Rename',
        'card.delete': 'Delete',
        'card.more': 'More actions',
        'date.today': 'Today',
    },
    zh: {
        'nav.theme': '切换主题',
        'nav.lang': 'Switch language',
        'auth.title': '访问受保护的文件',
        'auth.label': '访问令牌',
        'auth.remember': '在此设备上记住令牌',
        'auth.enter': '进入文件管理',
        'auth.logout': '退出',
        'auth.retry': '重试',
        'auth.warning': '当前连接未加密，请仅在可信网络中输入令牌。',
        'auth.invalid': '访问令牌无效或已失效，请重新输入。',
        'auth.failed': '暂时无法验证访问权限，请检查服务后重试。',
        'auth.storage': '浏览器存储不可用，刷新后需重新登录。',
        'nav.online': '服务在线',
        'nav.offline': '连接中断',
        'server.copy': '复制',
        'server.qr': '放大二维码',
        'server.connect': '连接其他设备',
        'server.hint': '同一网络下，扫码打开文件库',
        'server.local': '本机访问地址',
        'server.localHint': '此地址仅限当前设备访问',
        'server.globalHint': '全球单播 IPv6 地址，未验证公网可达性',
        'server.ipv4': 'IPv4 · 局域网',
        'server.ula': 'IPv6 · 内网 (ULA)',
        'server.global': 'IPv6 · 全球单播',
        'server.loopback4': 'IPv4 · 仅本机',
        'server.loopback6': 'IPv6 · 仅本机',
        'upload.title': '传输文件',
        'upload.choose': '选择文件',
        'upload.choosing': '上传中...',
        'upload.drop': '拖放文件到这里',
        'upload.hint': '支持批量上传 · 单个文件最大 10 GB',
        'upload.uploading': '正在上传',
        'upload.cancel': '取消未完成的上传',
        'upload.cancelled': '已取消上传',
        'upload.remaining': '剩余 {n} 秒',
        'upload.saving': '正在保存…',
        'library.title': '文件库',
        'library.search': '查找文件',
        'library.grid': '紧凑网格',
        'library.sort': '文件排序',
        'library.recent': '最新上传',
        'library.oldest': '最早上传',
        'library.name': '文件名称',
        'library.size': '最大优先',
        'library.noMatch': '没有匹配的文件',
        'library.tryAgain': '试试其他文件名',
        'library.refresh': '刷新',
        'library.loading': '加载中...',
        'library.empty_title': '暂无文件',
        'library.empty_text': '上传你的第一个文件',
        'library.files_count': '{n} 个文件',
        'library.one': '1 个文件',
        'modal.close': '关闭',
        'modal.cancel': '取消',
        'modal.confirm': '确认',
        'modal.saving': '保存中...',
        'modal.delete_title': '删除文件',
        'modal.delete_msg': '确定要删除',
        'modal.delete_hint': '此操作不可撤销。',
        'modal.delete': '删除',
        'modal.deleting': '删除中...',
        'modal.rename_title': '重命名',
        'modal.rename_placeholder': '输入新文件名',
        'modal.rename_hint': '不能包含 / \\ 或 ..',
        'modal.qr_title': '扫码访问',
        'toast.copied': '已复制到剪贴板',
        'toast.copy_failed': '复制失败',
        'toast.upload_success': '已上传 {name}',
        'toast.upload_failed': '上传失败',
        'toast.network_error': '网络错误',
        'toast.download_success': '已请求下载 {name}',
        'toast.download_failed': '下载失败',
        'toast.delete_success': '已删除 {name}',
        'toast.delete_failed': '删除失败',
        'toast.rename_success': '重命名成功',
        'toast.rename_failed': '重命名失败',
        'toast.invalid_id': '无效的文件 ID',
        'toast.invalid_filename': '无效的文件名',
        'toast.upload_wait': '正在上传中，请稍候',
        'toast.load_failed': '加载失败：{msg}',
        'validation.enter_filename': '请输入文件名',
        'validation.invalid_chars': '不能包含 / \\ 或 ..',
        'validation.same_name': '请输入不同的文件名',
        'date.yesterday': '昨天',
        'footer.secure': 'HTTPS 已启用',
        'footer.insecure': 'HTTP 明文传输',
        'footer.protected': '令牌认证已开启',
        'footer.public': '未开启认证',
        'card.download': '下载',
        'card.rename': '重命名',
        'card.delete': '删除',
        'card.more': '更多操作',
        'date.today': '今天',
    },
};

function t(key, params = {}) {
    const lang = state.lang || 'en';
    let str = I18N[lang]?.[key] || I18N.en[key] || key;
    for (const [k, v] of Object.entries(params)) {
        str = str.replace(`{${k}}`, () => v);
    }
    return str;
}

function translate(el, key) {
    el.dataset.i18n = key;
    el.textContent = t(key);
}

function applyLang(root = document) {
    root.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        el.textContent = t(key);
    });
    root.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    root.querySelectorAll('[data-i18n-title]').forEach(el => {
        el.title = t(el.dataset.i18nTitle);
        el.setAttribute('aria-label', el.title);
    });
    if (root === document) document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
}

function toggleLang() {
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    try { localStorage.setItem(LANG_STORAGE_KEY, state.lang); } catch (_) {}
    applyLang();
    for (const { card, file } of state.rows) {
        card.querySelector('time').textContent = formatDate(file.created_at);
    }
    sortFiles();
    filterFiles();
    updateProgress();
    syncUiState();
}

function readStorage(type, key) {
    try { return window[type].getItem(key); } catch { return null; }
}

const state = {
    authEnabled: false,
    token: '',
    session: null,
    currentRenameId: null,
    currentRenameName: '',
    activeLoads: 0,
    uploads: new Map(),
    isRenaming: false,
    loadRequestId: 0,
    theme: document.documentElement.dataset.theme || THEME_DARK,
    lang: readStorage('localStorage', LANG_STORAGE_KEY) || (navigator.language.startsWith('zh') ? 'zh' : 'en'),
    selectedUrl: '',
    pendingDeleteId: null,
    pendingDeleteName: '',
    isDeleting: false,
    rows: [],
};

const elements = {
    workspace: document.getElementById('workspace'),
    authPage: document.getElementById('authPage'),
    authForm: document.getElementById('authForm'),
    tokenInput: document.getElementById('tokenInput'),
    rememberToken: document.getElementById('rememberToken'),
    authWarning: document.getElementById('authWarning'),
    authError: document.getElementById('authError'),
    authRetry: document.getElementById('authRetry'),
    loginBtn: document.getElementById('loginBtn'),
    logoutBtn: document.getElementById('logoutBtn'),
    fileCount: document.getElementById('fileCount'),
    serverPanel: document.getElementById('serverPanel'),
    serverSelect: document.getElementById('serverSelect'),
    qrPreview: document.getElementById('qrPreview'),
    search: document.getElementById('search'),
    sort: document.getElementById('sort'),
    viewBtn: document.getElementById('viewBtn'),
    connection: document.getElementById('connection'),
    serverSelectValue: document.getElementById('serverSelectValue'),
    serverSelectMenu: document.getElementById('serverSelectMenu'),
    copyBtn: document.getElementById('copyBtn'),
    qrBtn: document.getElementById('qrBtn'),
    qrModal: document.getElementById('qrModal'),
    qrImage: document.getElementById('qrImage'),
    qrUrl: document.getElementById('qrUrl'),
    dropArea: document.getElementById('dropArea'),
    fileInput: document.getElementById('fileInput'),
    selectBtn: document.getElementById('selectBtn'),
    refreshBtn: document.getElementById('refreshBtn'),
    themeToggle: document.getElementById('themeToggle'),
    langToggle: document.getElementById('langToggle'),
    progress: document.getElementById('progress'),
    progressBar: document.getElementById('progressBar'),
    progressLabel: document.getElementById('progressLabel'),
    percent: document.getElementById('percent'),
    speed: document.getElementById('speed'),
    transferred: document.getElementById('transferred'),
    cancelUpload: document.getElementById('cancelUpload'),
    loadingState: document.getElementById('loadingState'),
    emptyState: document.getElementById('emptyState'),
    filesGrid: document.getElementById('filesGrid'),
    toastStack: document.getElementById('toastStack'),
    renameModal: document.getElementById('renameModal'),
    newFileName: document.getElementById('newFileName'),
    renameError: document.getElementById('renameError'),
    confirmRename: document.getElementById('confirmRename'),
    deleteModal: document.getElementById('deleteModal'),
    deleteFileName: document.getElementById('deleteFileName'),
    confirmDelete: document.getElementById('confirmDelete'),
    fileTemplate: document.getElementById('fileTemplate'),
};

function clearTokens() {
    for (const type of ['localStorage', 'sessionStorage']) {
        try { window[type].removeItem(TOKEN_KEY); } catch { /* Storage may be disabled. */ }
    }
}

function showAuth(message = '', retry = false) {
    elements.workspace.hidden = true;
    elements.connection.hidden = true;
    elements.logoutBtn.hidden = true;
    elements.authPage.hidden = false;
    elements.authForm.hidden = retry;
    elements.authRetry.hidden = !retry;
    elements.authWarning.hidden = location.protocol === 'https:';
    elements.authError.hidden = !message;
    elements.authError.dataset.i18n = message;
    elements.authError.textContent = message ? t(message) : '';
    elements.tokenInput.setAttribute('aria-invalid', String(message === 'auth.invalid'));
    if (!retry) elements.tokenInput.focus();
}

function signOut(message = '') {
    clearTokens();
    state.token = '';
    state.uploads.clear();
    state.session?.abort();
    state.session = null;
    state.loadRequestId++;
    state.isDeleting = state.isRenaming = false;
    closeDeleteModal();
    closeRenameModal();
    elements.deleteFileName.textContent = '';
    elements.fileInput.value = '';
    elements.toastStack.replaceChildren();
    if (elements.qrModal.open) elements.qrModal.close();
    elements.serverPanel.hidden = true;
    document.getElementById('network').hidden = true;
    elements.serverSelect.open = false;
    elements.serverSelectMenu.replaceChildren();
    elements.serverSelectValue.textContent = elements.qrUrl.textContent = state.selectedUrl = '';
    elements.qrImage.removeAttribute('src');
    elements.qrPreview.removeAttribute('src');
    elements.search.value = '';
    elements.authForm.reset();
    renderFiles([]);
    updateProgress();
    syncUiState();
    showAuth(message);
}

function showConnection(online) {
    elements.connection.classList.toggle('offline', !online);
    translate(elements.connection, online ? 'nav.online' : 'nav.offline');
}

// Bearer credentials are only sent to this origin; never follow redirects with them.
async function apiFetch(url, options = {}) {
    const target = new URL(url, location.origin);
    if (!state.session || target.origin !== location.origin || !target.pathname.startsWith('/api/')) {
        throw new Error('Access denied');
    }
    const headers = new Headers(options.headers);
    if (state.token) headers.set('Authorization', `Bearer ${state.token}`);
    const { signal } = state.session;
    const response = await fetch(target, {
        ...options, headers, signal, mode: 'same-origin', redirect: 'error', cache: 'no-store',
    });
    signal.throwIfAborted();
    if (response.status === 401) {
        signOut('auth.invalid');
        throw new Error('Unauthorized');
    }
    return response;
}

async function enterWorkspace(token = '', remember = false) {
    if (state.session) return;
    if (state.authEnabled && !/^[\x21-\x7e]+$/.test(token)) {
        clearTokens();
        showAuth('auth.invalid');
        return;
    }
    state.session = new AbortController();
    state.token = token;
    elements.loginBtn.disabled = true;
    const { signal } = state.session;
    try {
        const response = await apiFetch(`${API_BASE}/files`);
        const result = await response.json();
        if (signal.aborted) return;
        if (!response.ok || result.code !== 0) throw new Error('Cannot load files');
        elements.authForm.reset();
        elements.authPage.hidden = true;
        elements.workspace.hidden = false;
        elements.connection.hidden = false;
        showConnection(true);
        translate(document.getElementById('transport'), location.protocol === 'https:' ? 'footer.secure' : 'footer.insecure');
        translate(document.getElementById('authStatus'), state.authEnabled ? 'footer.protected' : 'footer.public');
        elements.logoutBtn.hidden = !state.authEnabled;
        clearTokens();
        if (state.authEnabled) {
            try {
                (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
            } catch {
                showToast(t('auth.storage'));
            }
        }
        renderFiles(result.data.files);
        loadServerInfo();
    } catch {
        if (!signal.aborted) {
            state.session = null;
            state.token = '';
            showAuth('auth.failed', !state.authEnabled);
        }
    } finally {
        elements.loginBtn.disabled = false;
    }
}

async function checkAccess() {
    elements.authRetry.disabled = true;
    try {
        const response = await fetch(`${API_BASE}/auth/status`, { cache: 'no-store', redirect: 'error' });
        const result = await response.json();
        if (!response.ok || result.code !== 0 || typeof result.data?.enabled !== 'boolean') {
            throw new Error('Invalid status');
        }
        state.authEnabled = result.data.enabled;
        if (!state.authEnabled) return enterWorkspace();
        const temporary = readStorage('sessionStorage', TOKEN_KEY);
        const saved = temporary || readStorage('localStorage', TOKEN_KEY);
        if (saved) return enterWorkspace(saved, !temporary);
        showAuth();
    } catch {
        showAuth('auth.failed', true);
    } finally {
        elements.authRetry.disabled = false;
    }
}

function showToast(message, type = 'info') {
    if (elements.workspace.hidden) return;
    const modal = document.querySelector('dialog[open]');
    if (modal && type === 'error') {
        const error = modal.querySelector('[role="alert"]');
        if (error) {
            error.textContent = message;
            error.hidden = false;
            return;
        }
    }
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    elements.toastStack.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease-out';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function formatSize(bytes) {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
}

function formatDate(dateStr) {
    const date = new Date(dateStr);
    const now = new Date();
    const locale = state.lang === 'zh' ? 'zh-CN' : 'en-US';
    const time = date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit', hour12: false });
    if (date.toDateString() === now.toDateString()) return `${t('date.today')} ${time}`;
    now.setDate(now.getDate() - 1);
    if (date.toDateString() === now.toDateString()) return `${t('date.yesterday')} ${time}`;
    return date.toLocaleDateString(locale);
}

function getPreferredTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? THEME_DARK
        : THEME_LIGHT;
}

function setLoading(isLoading) {
    elements.loadingState.hidden = !isLoading;
    elements.emptyState.hidden = isLoading || Boolean(elements.filesGrid.querySelector('.file-card:not([hidden])'));
    elements.filesGrid.hidden = isLoading;
}

function isUploadingFiles() {
    return state.uploads.size > 0;
}

function isLoadingFiles() {
    return state.activeLoads > 0;
}

function getRenameValidationMessage(value) {
    const newName = value.trim();

    if (!newName) {
        return t('validation.enter_filename');
    }

    if (newName.includes('/') || newName.includes('\\') || newName.includes('..')) {
        return t('validation.invalid_chars');
    }

    if (state.currentRenameName && newName === state.currentRenameName) {
        return t('validation.same_name');
    }

    return '';
}

function setRenameValidation(message = '') {
    const hasError = Boolean(message);
    elements.renameError.hidden = !hasError;
    elements.renameError.textContent = message;
    elements.newFileName.classList.toggle('error', hasError);
    syncUiState();
}

function applyTheme(theme, persist = false) {
    state.theme = theme === THEME_DARK ? THEME_DARK : THEME_LIGHT;
    document.documentElement.dataset.theme = state.theme;

    if (!persist) {
        return;
    }

    try {
        localStorage.setItem(THEME_STORAGE_KEY, state.theme);
    } catch (_) {
        // ignore
    }
}

function toggleTheme() {
    const nextTheme = state.theme === THEME_DARK ? THEME_LIGHT : THEME_DARK;
    applyTheme(nextTheme, true);
}

function initTheme() {
    const initialTheme = document.documentElement.dataset.theme || getPreferredTheme();
    applyTheme(initialTheme, false);
}

function syncUiState() {
    const uploadBusy = isUploadingFiles();
    const loadBusy = isLoadingFiles();
    const renameValidationMessage = getRenameValidationMessage(elements.newFileName.value);

    elements.selectBtn.disabled = uploadBusy;
    elements.fileInput.disabled = uploadBusy;
    elements.refreshBtn.disabled = uploadBusy || loadBusy;
    elements.confirmRename.disabled = state.isRenaming || !state.currentRenameId || Boolean(renameValidationMessage);

    const selectText = elements.selectBtn.querySelector('span');
    if (selectText) selectText.textContent = uploadBusy ? t('upload.choosing') : t('upload.choose');
    elements.confirmRename.textContent = state.isRenaming ? t('modal.saving') : t('modal.confirm');

    elements.dropArea.classList.toggle('disabled', uploadBusy);
}

function fileKind(name) {
    if (/\.(jpg|jpeg|png|gif|webp|avif|bmp|svg)$/i.test(name)) return 'photo';
    if (/\.(zip|rar|7z|tar|gz|bz2|xz)$/i.test(name)) return 'archive';
    if (/\.(mp3|wav|ogg|aac|flac|m4a)$/i.test(name)) return 'audio';
    if (/\.(mp4|mov|webm|mkv|avi)$/i.test(name)) return 'video';
    if (/\.pdf$/i.test(name)) return 'pdf';
    return 'doc';
}

// Request small raster images only when visible. Never spend download tickets
// on thumbnails or embed active user content in the application document.
const previews = typeof IntersectionObserver === 'function' && typeof createImageBitmap === 'function'
    ? new IntersectionObserver(entries => {
        for (const { target, isIntersecting } of entries) {
            if (!isIntersecting || !target.isConnected) continue;
            previews.unobserve(target);
            drawThumbnail(target);
        }
    }) : null;

async function drawThumbnail(card) {
    const size = Number(card.dataset.previewSize);
    try {
        const response = await apiFetch(`${API_BASE}/download/${encodeURIComponent(card.dataset.id)}`, {
            headers: { Range: `bytes=0-${size - 1}` },
        });
        if (!response.ok || !card.isConnected || Number(response.headers.get('Content-Length')) !== size) {
            await response.body?.cancel();
            return;
        }
        const bitmap = await createImageBitmap(await response.blob());
        try {
            if (!card.isConnected) return;
            const canvas = document.createElement('canvas');
            canvas.width = canvas.height = 100;
            const side = Math.min(bitmap.width, bitmap.height);
            canvas.getContext('2d').drawImage(bitmap, (bitmap.width - side) / 2, (bitmap.height - side) / 2, side, side, 0, 0, 100, 100);
            card.querySelector('.thumb').replaceChildren(canvas);
        } finally {
            bitmap.close();
        }
    } catch { /* Keep the type icon when decoding fails. */ }
}

function renderFileItem(file) {
    const card = elements.fileTemplate.content.firstElementChild.cloneNode(true);
    const nameNode = card.querySelector('[data-name]');
    const sizeNode = card.querySelector('[data-size]');
    const dateNode = card.querySelector('[data-date]');

    nameNode.textContent = file.original_name;
    nameNode.title = file.original_name;
    sizeNode.textContent = formatSize(file.size);
    dateNode.textContent = formatDate(file.created_at);
    dateNode.dateTime = file.created_at;

    card.dataset.id = file.id;
    const kind = fileKind(file.original_name);
    const thumb = card.querySelector('.thumb');
    thumb.classList.add(kind);
    thumb.querySelector('use').setAttribute('href', `#${kind === 'pdf' ? 'doc' : kind}`);
    if (previews && file.size > 0 && file.size <= 5 * 1024 ** 2 && /\.(png|jpe?g|webp)$/i.test(file.id)) {
        card.dataset.previewSize = file.size;
        previews.observe(card);
    }

    applyLang(card);
    return { file, card, timestamp: Date.parse(file.created_at) };
}

function renderFiles(files) {
    previews?.disconnect();
    state.rows = files.map(renderFileItem);
    sortFiles();
    filterFiles();
}

function sortFiles() {
    const names = new Intl.Collator(state.lang === 'zh' ? 'zh' : 'en', { numeric: true });
    const compare = {
        recent: (a, b) => b.timestamp - a.timestamp,
        oldest: (a, b) => a.timestamp - b.timestamp,
        size: (a, b) => b.file.size - a.file.size,
        name: (a, b) => names.compare(a.file.original_name, b.file.original_name),
    };
    const fragment = document.createDocumentFragment();
    for (const { card } of state.rows.sort(compare[elements.sort.value])) fragment.appendChild(card);
    elements.filesGrid.replaceChildren(fragment);
}

function filterFiles() {
    const query = elements.search.value.trim().toLowerCase();
    let n = 0;
    let size = 0;
    for (const { card, file } of state.rows) {
        card.hidden = !file.original_name.toLowerCase().includes(query);
        if (!card.hidden) {
            n++;
            size += file.size;
        }
    }
    elements.fileCount.textContent = `${t(n === 1 ? 'library.one' : 'library.files_count', { n })} · ${formatSize(size)}`;
    translate(elements.emptyState.querySelector('h3'), query ? 'library.noMatch' : 'library.empty_title');
    translate(elements.emptyState.querySelector('p'), query ? 'library.tryAgain' : 'library.empty_text');
    elements.emptyState.hidden = Boolean(n) || isLoadingFiles();
}

function generateQRCode(text) {
    const qr = qrcode(0, 'M');
    qr.addData(text);
    qr.make();
    return qr.createDataURL(8);
}

function serverAddressLabel(url) {
    const host = new URL(url).hostname;
    if (host.startsWith('127.')) return 'server.loopback4';
    if (host === '[::1]') return 'server.loopback6';
    if (!host.startsWith('[')) return 'server.ipv4';
    return /^\[f[cd][0-9a-f]{2}:/i.test(host) ? 'server.ula' : 'server.global';
}

function selectServerUrl(url) {
    state.selectedUrl = url;
    const label = serverAddressLabel(url);
    const local = label.startsWith('server.loopback');
    translate(document.getElementById('networkLabel'), label);
    document.getElementById('network').hidden = false;
    translate(document.getElementById('shareTitle'), local ? 'server.local' : 'server.connect');
    translate(document.getElementById('shareHint'), local ? 'server.localHint' : label === 'server.global' ? 'server.globalHint' : 'server.hint');
    elements.serverSelectValue.textContent = url;
    elements.serverSelectMenu.querySelectorAll('.server-select__option').forEach(option => {
        option.classList.toggle('selected', option.dataset.value === url);
    });
    elements.serverSelect.open = false;
    updateQRCode(url);
}

async function loadServerInfo() {
    const session = state.session;
    try {
        const response = await apiFetch(`${API_BASE}/serverInfo`);
        const result = await response.json();

        if (session !== state.session || result.code !== 0) return;
        if (result.data?.version) document.getElementById('version').textContent = `LocalFiles / v${result.data.version}`;
        if (!result.data?.urls?.length) return;

        elements.serverSelectMenu.replaceChildren();
        result.data.urls.forEach(url => {
            const li = document.createElement('li');
            const option = document.createElement('button');
            option.type = 'button';
            option.className = 'server-select__option';
            option.dataset.value = url;
            const label = document.createElement('small');
            label.dataset.i18n = serverAddressLabel(url);
            label.textContent = t(label.dataset.i18n);
            option.append(label, url);
            option.addEventListener('click', () => selectServerUrl(url));
            li.appendChild(option);
            elements.serverSelectMenu.appendChild(li);
        });

        selectServerUrl(result.data.urls[0]);
        elements.serverPanel.hidden = false;
    } catch {
        if (session === state.session) elements.serverPanel.hidden = true;
    }
}

function updateQRCode(url) {
    if (url) {
        elements.qrImage.src = generateQRCode(url);
        elements.qrPreview.src = elements.qrImage.src;
        elements.qrUrl.textContent = url;
    }
}

async function copyToClipboard() {
    const selectedUrl = state.selectedUrl;
    if (!selectedUrl) {
        return;
    }

    try {
        await navigator.clipboard.writeText(selectedUrl);
        showToast(t('toast.copied'), 'success');

        elements.copyBtn.classList.add('copied');
        setTimeout(() => {
            elements.copyBtn.classList.remove('copied');
        }, 1000);
    } catch (error) {
        const textArea = document.createElement('textarea');
        textArea.value = selectedUrl;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        document.body.appendChild(textArea);
        textArea.select();

        try {
            if (!document.execCommand('copy')) throw new Error('Copy failed');
            showToast(t('toast.copied'), 'success');
            elements.copyBtn.classList.add('copied');
            setTimeout(() => {
                elements.copyBtn.classList.remove('copied');
            }, 1000);
        } catch (err) {
            showToast(t('toast.copy_failed'), 'error');
        }

        document.body.removeChild(textArea);
    }
}

async function loadFiles() {
    if (elements.workspace.hidden) return;
    const requestId = ++state.loadRequestId;
    state.activeLoads += 1;
    setLoading(true);
    syncUiState();

    try {
        const response = await apiFetch(`${API_BASE}/files`);
        const result = await response.json();
        if (requestId !== state.loadRequestId) {
            return;
        }

        if (result.code !== 0) {
            throw new Error(result.message || 'Request failed');
        }

        renderFiles(result.data?.files || []);
        showConnection(true);
    } catch (error) {
        if (requestId !== state.loadRequestId) {
            return;
        }

        showConnection(false);
        showToast(t('toast.load_failed', { msg: error.message }), 'error');
    } finally {
        state.activeLoads = Math.max(0, state.activeLoads - 1);
        setLoading(isLoadingFiles());
        syncUiState();
    }
}

// All XHRs in a batch contribute to one progress bar. Keep completed bytes
// in the total until the last response arrives, so progress never jumps back.
function updateProgress() {
    const entries = [...state.uploads.values()];
    elements.progress.hidden = !entries.length;
    if (!entries.length) {
        elements.progressLabel.textContent = '';
        return;
    }
    const total = entries.reduce((sum, item) => sum + item.file.size, 0);
    const loaded = entries.reduce((sum, item) => sum + item.loaded, 0);
    const percent = total ? Math.floor(loaded / total * 100) : 0;
    const rate = loaded * 1000 / Math.max(1, performance.now() - entries[0].started);
    elements.progressLabel.textContent = entries.length === 1 ? entries[0].file.name : t('library.files_count', { n: entries.length });
    elements.progressBar.value = percent;
    elements.percent.textContent = `${percent}%`;
    elements.transferred.textContent = `${formatSize(loaded)} / ${formatSize(total)}`;
    elements.speed.textContent = loaded === total ? t('upload.saving') : rate > 0
        ? `${formatSize(Math.max(1, rate))}/s · ${t('upload.remaining', { n: Math.ceil((total - loaded) / rate) })}` : '';
}

function finishUpload(xhr) {
    const item = state.uploads.get(xhr);
    if (!item) return;
    item.done = true;
    if ([...state.uploads.values()].every(entry => entry.done)) {
        state.uploads.clear();
        loadFiles();
    }
    updateProgress();
    syncUiState();
}

function uploadFile(file) {
    if (elements.workspace.hidden || !state.session) return;
    const { signal } = state.session;
    const formData = new FormData();
    formData.append('file', file);
    const xhr = new XMLHttpRequest();
    const item = { file, loaded: 0, started: performance.now(), done: false };
    state.uploads.set(xhr, item);
    updateProgress();
    syncUiState();
    const abort = () => xhr.abort();
    const finish = () => {
        signal.removeEventListener('abort', abort);
        finishUpload(xhr);
    };

    try {
        xhr.upload.addEventListener('progress', (event) => {
            if (!event.lengthComputable || !event.total || signal.aborted) return;
            item.loaded = Math.round(file.size * (event.loaded / event.total));
            updateProgress();
        });

        xhr.addEventListener('load', () => {
            try {
                if (signal.aborted) return;
                if (xhr.status === 401) {
                    signOut('auth.invalid');
                    return;
                }
                const response = JSON.parse(xhr.responseText || '{}');
                if (xhr.status >= 200 && xhr.status < 300 && response.code === 0) {
                    item.loaded = file.size;
                    showToast(t('toast.upload_success', { name: file.name }), 'success');
                } else {
                    showToast(response.message || t('toast.upload_failed'), 'error');
                }
            } catch {
                showToast(t('toast.upload_failed'), 'error');
            }
        });

        xhr.addEventListener('error', () => {
            showConnection(false);
            showToast(t('toast.network_error'), 'error');
        });

        xhr.addEventListener('loadend', finish);
        signal.addEventListener('abort', abort, { once: true });
        xhr.open('POST', `${location.origin}${API_BASE}/upload`);
        if (state.token) xhr.setRequestHeader('Authorization', `Bearer ${state.token}`);
        xhr.send(formData);
    } catch (error) {
        finish();
        showToast(t('toast.upload_failed'), 'error');
    }
}

async function downloadFile(id, fileName) {
    const session = state.session;
    if (!session) return;
    try {
        const encoded = encodeURIComponent(id);
        let url = `${API_BASE}/download/${encoded}`;
        if (state.authEnabled) {
            const response = await apiFetch(`${API_BASE}/download-ticket/${encoded}`, { method: 'POST' });
            const result = await response.json();
            if (session !== state.session) return;
            if (!response.ok || result.code !== 0) throw new Error();
            const target = new URL(result.data.url, location.origin);
            if (target.origin !== location.origin || !target.pathname.startsWith('/api/download/')) throw new Error();
            url = target.href;
        }
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.referrerPolicy = 'no-referrer';
        document.body.appendChild(link);
        link.click();
        link.remove();
        showToast(t('toast.download_success', { name: fileName }), 'success');
    } catch {
        showToast(t('toast.download_failed'), 'error');
    }
}

function openDeleteModal(id, fileName) {
    state.pendingDeleteId = id;
    state.pendingDeleteName = fileName;
    state.isDeleting = false;
    elements.deleteFileName.textContent = fileName;
    elements.deleteModal.querySelector('[role="alert"]').hidden = true;
    elements.confirmDelete.disabled = false;
    elements.confirmDelete.textContent = t('modal.delete');
    elements.deleteModal.showModal();
}

function closeDeleteModal() {
    if (state.isDeleting) return;
    if (elements.deleteModal.open) elements.deleteModal.close();
    state.pendingDeleteId = null;
    state.pendingDeleteName = '';
}

async function confirmDeleteFile() {
    if (!state.pendingDeleteId || state.isDeleting) return;

    state.isDeleting = true;
    elements.confirmDelete.disabled = true;
    elements.confirmDelete.textContent = t('modal.deleting');

    try {
        const response = await apiFetch(`${API_BASE}/files/${encodeURIComponent(state.pendingDeleteId)}`, {
            method: 'DELETE',
        });
        const data = await response.json();

        if (data.code === 0) {
            showToast(t('toast.delete_success', { name: state.pendingDeleteName }), 'success');
            elements.deleteModal.close();
            await loadFiles();
        } else {
            showToast(data.message || t('toast.delete_failed'), 'error');
        }
    } catch (error) {
        showToast(t('toast.delete_failed') + ': ' + error.message, 'error');
    } finally {
        state.isDeleting = false;
        elements.confirmDelete.disabled = false;
        elements.confirmDelete.textContent = t('modal.delete');
    }
}

function openRenameModal(id, currentName) {
    state.currentRenameId = id;
    state.currentRenameName = currentName;
    elements.renameModal.showModal();
    elements.newFileName.value = currentName;
    setRenameValidation('');
    elements.newFileName.focus();
    elements.newFileName.select();
    syncUiState();
}

function closeRenameModal() {
    if (state.isRenaming) {
        return;
    }

    if (elements.renameModal.open) elements.renameModal.close();
    state.currentRenameId = null;
    state.currentRenameName = '';
    elements.newFileName.value = '';
    setRenameValidation('');
    syncUiState();
}

async function confirmRename() {
    const validationMessage = getRenameValidationMessage(elements.newFileName.value);
    if (validationMessage) {
        setRenameValidation(validationMessage);
        elements.newFileName.focus();
        return;
    }

    if (!state.currentRenameId) {
        showToast(t('toast.invalid_id'), 'error');
        return;
    }

    const newName = elements.newFileName.value.trim();
    state.isRenaming = true;
    syncUiState();

    let renameSucceeded = false;

    try {
        const response = await apiFetch(`${API_BASE}/files/${encodeURIComponent(state.currentRenameId)}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ new_name: newName }),
        });
        const data = await response.json();

        if (data.code === 0) {
            renameSucceeded = true;
            showToast(t('toast.rename_success'), 'success');
        } else {
            if (data.code >= 200 && data.code < 300) {
                setRenameValidation(data.message || t('toast.invalid_filename'));
            }
            showToast(data.message || t('toast.rename_failed'), 'error');
        }
    } catch (error) {
        showToast(t('toast.rename_failed') + ': ' + error.message, 'error');
    } finally {
        state.isRenaming = false;
        syncUiState();
    }

    if (!renameSucceeded) {
        return;
    }

    closeRenameModal();
    await loadFiles();
}

function handleFileActionClick(target) {
    const actionButton = target.closest('[data-action]');
    if (!actionButton) {
        return;
    }

    const card = actionButton.closest('.file-card');
    if (!card) {
        return;
    }

    const id = card.dataset.id;
    const name = card.querySelector('[data-name]')?.textContent || '';
    const action = actionButton.dataset.action;
    card.querySelector('details').open = false;

    if (action === 'download') {
        downloadFile(id, name);
    } else if (action === 'rename') {
        openRenameModal(id, name);
    } else if (action === 'delete') {
        openDeleteModal(id, name);
    }
}

function bindEvents() {
    elements.authForm.addEventListener('submit', (event) => {
        event.preventDefault();
        enterWorkspace(elements.tokenInput.value.trim(), elements.rememberToken.checked);
    });
    elements.authRetry.addEventListener('click', checkAccess);
    elements.logoutBtn.addEventListener('click', () => signOut());
    elements.cancelUpload.addEventListener('click', () => {
        for (const [xhr, item] of state.uploads) {
            if (!item.done) xhr.abort();
        }
        showToast(t('upload.cancelled'));
    });
    elements.search.addEventListener('input', filterFiles);
    elements.sort.addEventListener('change', sortFiles);
    elements.viewBtn.addEventListener('click', () => {
        const compact = elements.filesGrid.classList.toggle('compact');
        elements.viewBtn.setAttribute('aria-pressed', String(compact));
    });
    window.addEventListener('offline', () => showConnection(false));
    window.addEventListener('online', loadFiles);

    elements.selectBtn.addEventListener('click', () => {
        if (isUploadingFiles()) {
            return;
        }
        elements.fileInput.click();
    });

    elements.refreshBtn.addEventListener('click', () => {
        if (isLoadingFiles() || isUploadingFiles()) {
            return;
        }
        loadFiles();
    });

    // 移动端点击上传区域也可选择文件
    elements.dropArea.addEventListener('click', (event) => {
        if (isUploadingFiles()) {
            return;
        }
        // 避免与按钮点击重复触发
        if (event.target.closest('.btn')) {
            return;
        }
        elements.fileInput.click();
    });

    elements.themeToggle?.addEventListener('click', toggleTheme);
    elements.langToggle?.addEventListener('click', toggleLang);

    document.addEventListener('click', (event) => {
        for (const menu of document.querySelectorAll('details[open]')) {
            if (!menu.contains(event.target)) menu.open = false;
        }
    });

    elements.copyBtn?.addEventListener('click', copyToClipboard);

    elements.qrBtn?.addEventListener('click', () => {
        elements.qrModal.showModal();
    });

    elements.dropArea.addEventListener('dragover', (event) => {
        event.preventDefault();
        if (isUploadingFiles()) {
            return;
        }
        elements.dropArea.classList.add('drag-over');
    });

    elements.dropArea.addEventListener('dragleave', () => {
        elements.dropArea.classList.remove('drag-over');
    });

    elements.dropArea.addEventListener('drop', (event) => {
        event.preventDefault();
        elements.dropArea.classList.remove('drag-over');

        if (isUploadingFiles()) {
            showToast(t('toast.upload_wait'), 'info');
            return;
        }

        const files = Array.from(event.dataTransfer.files || []);
        files.forEach(uploadFile);
    });

    elements.fileInput.addEventListener('change', (event) => {
        const files = Array.from(event.target.files || []);
        files.forEach(uploadFile);
        elements.fileInput.value = '';
    });

    elements.filesGrid.addEventListener('click', (event) => {
        handleFileActionClick(event.target);
    });

    elements.confirmRename.addEventListener('click', confirmRename);
    elements.confirmDelete.addEventListener('click', confirmDeleteFile);

    [elements.renameModal, elements.qrModal, elements.deleteModal].forEach(modal => {
        const close = () => {
            if (modal === elements.renameModal) closeRenameModal();
            else if (modal === elements.deleteModal) closeDeleteModal();
            else modal.close();
        };
        modal.addEventListener('click', event => {
            if (event.target.closest('[data-action="close"]') || (event.target === modal && !modal.matches(':hover'))) close();
        });
        modal.addEventListener('cancel', event => {
            event.preventDefault();
            close();
        });
    });

    elements.newFileName.addEventListener('input', () => {
        setRenameValidation(getRenameValidationMessage(elements.newFileName.value));
    });

    elements.newFileName.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' && !event.isComposing && !state.isRenaming) {
            confirmRename();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            for (const menu of document.querySelectorAll('details[open]')) {
                menu.open = false;
                menu.querySelector('summary').focus();
            }
        }
    });
}

function init() {
    const lines = document.getElementById('waveLines');
    for (let k = 0; k < 43; k++) {
        const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
        path.setAttribute('opacity', 0.9 - k * 0.012);
        path.setAttribute('d', `M-20 ${107 + k * 4} C${110 + k * 2} ${108 + k * 9} ${85 + k * 2} ${522 - k * 3} 336 ${350 - k * 1.8} S${455 + k * 4} ${110 + k * 4} 600 ${160 + k * 4}`);
        lines.appendChild(path);
    }
    initTheme();
    applyLang();
    syncUiState();
    bindEvents();
    checkAccess();
}

document.addEventListener('DOMContentLoaded', init);
