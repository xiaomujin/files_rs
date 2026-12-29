const API_BASE = '/api';
const THEME_STORAGE_KEY = 'theme';
const THEME_LIGHT = 'lumen-day';
const THEME_DARK = 'lumen';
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
        // hero
        'hero.title': 'files',
        'hero.subtitle': 'drop · manage · download',
        // server
        'server.copy': 'Copy',
        'server.qr': 'QR Code',
        'server.ipv4': 'IPv4 · LAN',
        'server.ula': 'IPv6 · Private (ULA)',
        'server.global': 'IPv6 · Global unicast',
        'server.loopback4': 'IPv4 · This device only',
        'server.loopback6': 'IPv6 · This device only',
        // upload
        'upload.eyebrow': '01 · UPLOAD',
        'upload.title': 'upload',
        'upload.choose': 'Choose',
        'upload.choosing': 'Uploading...',
        'upload.drop': 'drop files here',
        'upload.uploading': 'UPLOADING...',
        'upload.remaining': '{n} remaining...',
        'upload.progress': '{name} · {percent}%',
        // library
        'library.eyebrow': '02 · LIBRARY',
        'library.title': 'library',
        'library.refresh': 'Refresh',
        'library.loading': 'Loading...',
        'library.empty_title': 'no files yet',
        'library.empty_text': 'upload your first file to get started',
        'library.files_count': '{n} files',
        'library.loading_state': 'loading...',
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
        'date.days_ago': '{n}d ago',
        // footer
        'footer.text': 'files · built with rust + salvo',
        // file card
        'card.download': 'Download',
        'card.rename': 'Rename',
        'card.delete': 'Delete',
        // meter
        'meter.signal': 'SIGNAL · READY',
        'meter.drift': 'DRIFT · 0.00 σ',
        'meter.aria': 'Signal readout',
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
        'hero.title': 'files',
        'hero.subtitle': '上传 · 管理 · 下载',
        'server.copy': '复制',
        'server.qr': '二维码',
        'server.ipv4': 'IPv4 · 局域网',
        'server.ula': 'IPv6 · 内网 (ULA)',
        'server.global': 'IPv6 · 全球单播',
        'server.loopback4': 'IPv4 · 仅本机',
        'server.loopback6': 'IPv6 · 仅本机',
        'upload.eyebrow': '01 · 上传',
        'upload.title': '上传',
        'upload.choose': '选择文件',
        'upload.choosing': '上传中...',
        'upload.drop': '拖拽文件到此处',
        'upload.uploading': '上传中...',
        'upload.remaining': '剩余 {n} 个...',
        'upload.progress': '{name} · {percent}%',
        'library.eyebrow': '02 · 文件库',
        'library.title': '文件库',
        'library.refresh': '刷新',
        'library.loading': '加载中...',
        'library.empty_title': '暂无文件',
        'library.empty_text': '上传你的第一个文件',
        'library.files_count': '{n} 个文件',
        'library.loading_state': '加载中...',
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
        'date.days_ago': '{n}天前',
        'footer.text': 'files · 基于 Rust + Salvo 构建',
        'card.download': '下载',
        'card.rename': '重命名',
        'card.delete': '删除',
        'meter.signal': '信号 · 就绪',
        'meter.drift': '漂移 · 0.00 σ',
        'meter.aria': '信号读数',
    },
};

function t(key, params = {}) {
    const lang = state.lang || 'en';
    let str = I18N[lang]?.[key] || I18N.en[key] || key;
    for (const [k, v] of Object.entries(params)) {
        str = str.replace(`{${k}}`, v);
    }
    return str;
}

function applyLang() {
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const key = el.dataset.i18n;
        el.textContent = t(key);
    });
    document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
        el.placeholder = t(el.dataset.i18nPlaceholder);
    });
    document.querySelectorAll('[data-i18n-title]').forEach(el => {
        el.title = t(el.dataset.i18nTitle);
    });
    document.querySelectorAll('[data-i18n-aria]').forEach(el => {
        el.setAttribute('aria-label', t(el.dataset.i18nAria));
    });
    document.documentElement.lang = state.lang === 'zh' ? 'zh-CN' : 'en';
    if (elements.langToggle) {
        elements.langToggle.textContent = state.lang === 'zh' ? 'En' : '中文';
    }
}

function toggleLang() {
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    try { localStorage.setItem(LANG_STORAGE_KEY, state.lang); } catch (_) {}
    applyLang();
    elements.fileCount.textContent = t('library.files_count', { n: state.fileCount });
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
    activeUploads: 0,
    isRenaming: false,
    loadRequestId: 0,
    theme: document.documentElement.dataset.theme || THEME_DARK,
    lang: readStorage('localStorage', LANG_STORAGE_KEY) || (navigator.language.startsWith('zh') ? 'zh' : 'en'),
    selectedUrl: '',
    pendingDeleteId: null,
    pendingDeleteName: '',
    isDeleting: false,
    fileCount: 0,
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
    serverSelectTrigger: document.getElementById('serverSelectTrigger'),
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
    state.session?.abort();
    state.session = null;
    state.loadRequestId++;
    state.isDeleting = state.isRenaming = false;
    closeDeleteModal();
    closeRenameModal();
    elements.deleteFileName.textContent = '';
    elements.fileInput.value = '';
    elements.toastStack.replaceChildren();
    elements.qrModal.hidden = elements.serverPanel.hidden = true;
    elements.serverSelect.classList.remove('open');
    elements.serverSelectMenu.replaceChildren();
    elements.serverSelectValue.textContent = elements.qrUrl.textContent = state.selectedUrl = '';
    elements.qrImage.removeAttribute('src');
    elements.authForm.reset();
    renderFiles([], 0);
    setProgress(false);
    showAuth(message);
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
        elements.logoutBtn.hidden = !state.authEnabled;
        clearTokens();
        if (state.authEnabled) {
            try {
                (remember ? localStorage : sessionStorage).setItem(TOKEN_KEY, token);
            } catch {
                showToast(t('auth.storage'));
            }
        }
        renderFiles(result.data.files, result.data.total);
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
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const locale = state.lang === 'zh' ? 'zh-CN' : 'en-US';

    if (days === 0) {
        return date.toLocaleTimeString(locale, { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
        return t('date.yesterday');
    } else if (days < 7) {
        return t('date.days_ago', { n: days });
    } else {
        return date.toLocaleDateString(locale, { month: 'short', day: 'numeric' });
    }
}

function getPreferredTheme() {
    return window.matchMedia('(prefers-color-scheme: dark)').matches
        ? THEME_DARK
        : THEME_LIGHT;
}

function setLoading(isLoading) {
    elements.loadingState.hidden = !isLoading;
    if (isLoading) {
        elements.emptyState.hidden = true;
        elements.filesGrid.style.display = 'none';
    }
}

function setEmptyState(isEmpty) {
    elements.emptyState.hidden = !isEmpty;
    elements.filesGrid.style.display = isEmpty ? 'none' : 'grid';
}

function setProgress(active, percent = 0, text = t('upload.uploading')) {
    elements.progress.hidden = !active;
    elements.progressBar.style.width = `${percent}%`;
    elements.progressLabel.textContent = text;
}

function isUploadingFiles() {
    return state.activeUploads > 0;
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
    const refreshText = elements.refreshBtn.querySelector('span');

    if (selectText) selectText.textContent = uploadBusy ? t('upload.choosing') : t('upload.choose');
    if (refreshText) refreshText.textContent = loadBusy ? t('library.loading') : t('library.refresh');
    elements.confirmRename.textContent = state.isRenaming ? t('modal.saving') : t('modal.confirm');

    elements.dropArea.classList.toggle('disabled', uploadBusy);
}

function escapeAttribute(value) {
    return String(value)
        .replaceAll('&', '&amp;')
        .replaceAll('"', '&quot;')
        .replaceAll("'", '&#39;')
        .replaceAll('<', '&lt;')
        .replaceAll('>', '&gt;');
}

function renderFileItem(file) {
    const fragment = elements.fileTemplate.content.cloneNode(true);
    const card = fragment.querySelector('.file-card');
    const nameNode = fragment.querySelector('[data-name]');
    const sizeNode = fragment.querySelector('[data-size]');
    const dateNode = fragment.querySelector('[data-date]');

    nameNode.textContent = file.original_name;
    nameNode.title = file.original_name;
    sizeNode.textContent = formatSize(file.size);
    dateNode.textContent = formatDate(file.created_at);

    card.dataset.id = file.id;
    card.dataset.fileName = escapeAttribute(file.original_name);

    // 移动端触摸反馈
    addTouchFeedback(card);

    return fragment;
}

function addTouchFeedback(element) {
    if (!('ontouchstart' in window)) return;

    element.addEventListener('touchstart', () => {
        element.style.transform = 'scale(0.98)';
    }, { passive: true });

    element.addEventListener('touchend', () => {
        element.style.transform = '';
    }, { passive: true });

    element.addEventListener('touchcancel', () => {
        element.style.transform = '';
    }, { passive: true });
}

function renderFiles(files, total) {
    elements.filesGrid.innerHTML = '';
    state.fileCount = total;
    elements.fileCount.textContent = t('library.files_count', { n: total });

    if (!files.length) {
        setEmptyState(true);
        return;
    }

    setEmptyState(false);
    const fragment = document.createDocumentFragment();
    files.forEach((file) => {
        fragment.appendChild(renderFileItem(file));
    });
    elements.filesGrid.appendChild(fragment);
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
    elements.serverSelectValue.textContent = url;
    elements.serverSelectMenu.querySelectorAll('.server-select__option').forEach(option => {
        option.classList.toggle('selected', option.dataset.value === url);
    });
    elements.serverSelect.classList.remove('open');
    updateQRCode(url);
}

async function loadServerInfo() {
    const session = state.session;
    try {
        const response = await apiFetch(`${API_BASE}/serverInfo`);
        const result = await response.json();

        if (session !== state.session || result.code !== 0 || !result.data?.urls?.length) {
            return;
        }

        elements.serverSelectMenu.innerHTML = '';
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
        elements.serverPanel.hidden = true;
    }
}

function updateQRCode(url) {
    if (url) {
        elements.qrImage.src = generateQRCode(url);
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
            document.execCommand('copy');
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

        renderFiles(result.data?.files || [], result.data?.total || 0);
    } catch (error) {
        if (requestId !== state.loadRequestId) {
            return;
        }

        setEmptyState(true);
        showToast(t('toast.load_failed', { msg: error.message }), 'error');
    } finally {
        state.activeLoads = Math.max(0, state.activeLoads - 1);
        setLoading(isLoadingFiles());
        syncUiState();
    }
}

function beginUpload(fileName) {
    state.activeUploads += 1;
    setProgress(true, 0, t('upload.choosing') + ' ' + fileName);
    syncUiState();
}

function finishUpload() {
    state.activeUploads = Math.max(0, state.activeUploads - 1);

    if (isUploadingFiles()) {
        setProgress(true, 100, t('upload.remaining', { n: state.activeUploads }));
    } else {
        setProgress(false, 0, t('upload.uploading'));
    }

    syncUiState();
}

function uploadFile(file) {
    if (elements.workspace.hidden || !state.session) return;
    const { signal } = state.session;
    beginUpload(file.name);

    const formData = new FormData();
    formData.append('file', file);

    try {
        const xhr = new XMLHttpRequest();

        xhr.upload.addEventListener('progress', (event) => {
            if (!event.lengthComputable) {
                return;
            }
            const percent = (event.loaded / event.total) * 100;
            setProgress(true, percent, t('upload.progress', { name: file.name, percent: Math.round(percent) }));
        });

        xhr.addEventListener('load', async () => {
            try {
                if (signal.aborted) return;
                if (xhr.status === 401) {
                    signOut('auth.invalid');
                    return;
                }
                const response = JSON.parse(xhr.responseText || '{}');
                if (response.code === 0) {
                    showToast(t('toast.upload_success', { name: file.name }), 'success');
                    await loadFiles();
                } else {
                    showToast(response.message || t('toast.upload_failed'), 'error');
                }
            } catch {
                showToast(t('toast.upload_failed'), 'error');
            } finally {
                finishUpload();
            }
        });

        xhr.addEventListener('error', () => {
            finishUpload();
            showToast(t('toast.network_error'), 'error');
        });

        const abort = () => xhr.abort();
        xhr.addEventListener('abort', finishUpload);
        xhr.addEventListener('loadend', () => signal.removeEventListener('abort', abort));
        signal.addEventListener('abort', abort, { once: true });
        xhr.open('POST', `${location.origin}${API_BASE}/upload`);
        if (state.token) xhr.setRequestHeader('Authorization', `Bearer ${state.token}`);
        xhr.send(formData);
    } catch (error) {
        finishUpload();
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
    elements.confirmDelete.disabled = false;
    elements.confirmDelete.textContent = t('modal.delete');
    elements.deleteModal.hidden = false;
}

function closeDeleteModal() {
    if (state.isDeleting) return;
    elements.deleteModal.hidden = true;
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
            elements.deleteModal.hidden = true;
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
    elements.renameModal.hidden = false;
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

    elements.renameModal.hidden = true;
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

    elements.serverSelectTrigger?.addEventListener('click', () => {
        elements.serverSelect.classList.toggle('open');
    });

    document.addEventListener('click', (event) => {
        if (!elements.serverSelect?.contains(event.target)) {
            elements.serverSelect?.classList.remove('open');
        }
    });

    elements.copyBtn?.addEventListener('click', copyToClipboard);

    elements.qrBtn?.addEventListener('click', () => {
        elements.qrModal.hidden = false;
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
        modal?.addEventListener('click', (event) => {
            const action = event.target.closest('[data-action]')?.dataset.action;
            if (action === 'close' || event.target === modal) {
                modal.hidden = true;
                if (modal === elements.renameModal) {
                    closeRenameModal();
                } else if (modal === elements.deleteModal) {
                    closeDeleteModal();
                }
            }
        });
    });

    elements.newFileName.addEventListener('input', () => {
        setRenameValidation(getRenameValidationMessage(elements.newFileName.value));
    });

    elements.newFileName.addEventListener('keydown', (event) => {
        if (event.key === 'Enter') {
            confirmRename();
        } else if (event.key === 'Escape') {
            closeRenameModal();
        }
    });

    document.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            if (!elements.deleteModal.hidden) {
                closeDeleteModal();
            } else if (!elements.renameModal.hidden) {
                closeRenameModal();
            } else if (!elements.qrModal.hidden) {
                elements.qrModal.hidden = true;
            }
        }
    });
}

function init() {
    initTheme();
    applyLang();
    syncUiState();
    bindEvents();
    checkAccess();
}

document.addEventListener('DOMContentLoaded', init);
