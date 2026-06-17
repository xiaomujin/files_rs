const API_BASE = '/api';
const THEME_STORAGE_KEY = 'theme';
const THEME_LIGHT = 'lumen-day';
const THEME_DARK = 'lumen';

const state = {
    currentRenameId: null,
    currentRenameName: '',
    activeLoads: 0,
    activeUploads: 0,
    isRenaming: false,
    loadRequestId: 0,
    theme: document.documentElement.dataset.theme || THEME_DARK,
    selectedUrl: '',
    pendingDeleteId: null,
    pendingDeleteName: '',
    isDeleting: false,
};

const elements = {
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

function showToast(message, type = 'info') {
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

    if (days === 0) {
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else if (days === 1) {
        return 'Yesterday';
    } else if (days < 7) {
        return `${days}d ago`;
    } else {
        return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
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

function setProgress(active, percent = 0, text = 'Uploading...') {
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
        return 'Please enter a filename';
    }

    if (newName.includes('/') || newName.includes('\\') || newName.includes('..')) {
        return 'Cannot contain / \\ or ..';
    }

    if (state.currentRenameName && newName === state.currentRenameName) {
        return 'Please enter a different name';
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

    if (selectText) selectText.textContent = uploadBusy ? 'Uploading...' : 'Choose';
    if (refreshText) refreshText.textContent = loadBusy ? 'Loading...' : 'Refresh';
    elements.confirmRename.textContent = state.isRenaming ? 'Saving...' : 'Confirm';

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
    elements.fileCount.textContent = `${total} files`;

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
    const size = 240;
    return `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(text)}`;
}

function selectServerUrl(url) {
    state.selectedUrl = url;
    elements.serverSelectValue.textContent = url;
    elements.serverSelectMenu.querySelectorAll('.server-select__option').forEach(li => {
        li.classList.toggle('selected', li.dataset.value === url);
    });
    elements.serverSelect.classList.remove('open');
    updateQRCode(url);
}

async function loadServerInfo() {
    try {
        const response = await fetch(`${API_BASE}/serverInfo`);
        const result = await response.json();

        if (result.code !== 0 || !result.data?.urls?.length) {
            return;
        }

        elements.serverSelectMenu.innerHTML = '';
        result.data.urls.forEach(url => {
            const li = document.createElement('li');
            li.className = 'server-select__option';
            li.dataset.value = url;
            li.textContent = url;
            li.addEventListener('click', () => selectServerUrl(url));
            elements.serverSelectMenu.appendChild(li);
        });

        selectServerUrl(result.data.urls[0]);
        elements.serverPanel.hidden = false;
    } catch (error) {
        console.warn('Failed to load server info:', error);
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
        showToast('Copied to clipboard', 'success');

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
            showToast('Copied to clipboard', 'success');
            elements.copyBtn.classList.add('copied');
            setTimeout(() => {
                elements.copyBtn.classList.remove('copied');
            }, 1000);
        } catch (err) {
            showToast('Copy failed', 'error');
        }

        document.body.removeChild(textArea);
    }
}

async function loadFiles() {
    const requestId = ++state.loadRequestId;
    state.activeLoads += 1;
    setLoading(true);
    syncUiState();

    try {
        const response = await fetch(`${API_BASE}/files`);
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
        showToast(`Failed to load: ${error.message}`, 'error');
    } finally {
        state.activeLoads = Math.max(0, state.activeLoads - 1);
        setLoading(isLoadingFiles());
        syncUiState();
    }
}

function beginUpload(fileName) {
    state.activeUploads += 1;
    setProgress(true, 0, `Uploading ${fileName}...`);
    syncUiState();
}

function finishUpload() {
    state.activeUploads = Math.max(0, state.activeUploads - 1);

    if (isUploadingFiles()) {
        setProgress(true, 100, `${state.activeUploads} remaining...`);
    } else {
        setProgress(false, 0, 'Uploading...');
    }

    syncUiState();
}

function uploadFile(file) {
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
            setProgress(true, percent, `${file.name} · ${Math.round(percent)}%`);
        });

        xhr.addEventListener('load', async () => {
            try {
                const response = JSON.parse(xhr.responseText || '{}');
                if (response.code === 0) {
                    showToast(`Uploaded ${file.name}`, 'success');
                    await loadFiles();
                } else {
                    showToast(response.message || 'Upload failed', 'error');
                }
            } finally {
                finishUpload();
            }
        });

        xhr.addEventListener('error', () => {
            finishUpload();
            showToast('Network error', 'error');
        });

        xhr.open('POST', `${API_BASE}/upload`);
        xhr.send(formData);
    } catch (error) {
        finishUpload();
        showToast(`Upload failed: ${error.message}`, 'error');
    }
}

async function downloadFile(id, fileName) {
    try {
        const response = await fetch(`${API_BASE}/download/${encodeURIComponent(id)}`);
        const contentType = response.headers.get('Content-Type') || '';

        if (contentType.includes('application/json')) {
            const error = await response.json();
            showToast(error.message || 'Download failed', 'error');
            return;
        }

        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        showToast(`Downloaded ${fileName}`, 'success');
    } catch (error) {
        showToast(`Download failed: ${error.message}`, 'error');
    }
}

function openDeleteModal(id, fileName) {
    state.pendingDeleteId = id;
    state.pendingDeleteName = fileName;
    state.isDeleting = false;
    elements.deleteFileName.textContent = fileName;
    elements.confirmDelete.disabled = false;
    elements.confirmDelete.textContent = 'delete';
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
    elements.confirmDelete.textContent = 'deleting...';

    try {
        const response = await fetch(`${API_BASE}/files/${encodeURIComponent(state.pendingDeleteId)}`, {
            method: 'DELETE',
        });
        const data = await response.json();

        if (data.code === 0) {
            showToast(`Deleted ${state.pendingDeleteName}`, 'success');
            elements.deleteModal.hidden = true;
            await loadFiles();
        } else {
            showToast(data.message || 'Delete failed', 'error');
        }
    } catch (error) {
        showToast(`Delete failed: ${error.message}`, 'error');
    } finally {
        state.isDeleting = false;
        elements.confirmDelete.disabled = false;
        elements.confirmDelete.textContent = 'delete';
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
        showToast('Invalid file ID', 'error');
        return;
    }

    const newName = elements.newFileName.value.trim();
    state.isRenaming = true;
    syncUiState();

    let renameSucceeded = false;

    try {
        const response = await fetch(`${API_BASE}/files/${encodeURIComponent(state.currentRenameId)}`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ new_name: newName }),
        });
        const data = await response.json();

        if (data.code === 0) {
            renameSucceeded = true;
            showToast('Renamed successfully', 'success');
        } else {
            if (data.code >= 200 && data.code < 300) {
                setRenameValidation(data.message || 'Invalid filename');
            }
            showToast(data.message || 'Rename failed', 'error');
        }
    } catch (error) {
        showToast(`Rename failed: ${error.message}`, 'error');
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
            showToast('Upload in progress, please wait', 'info');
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
    syncUiState();
    bindEvents();
    loadServerInfo();
    loadFiles();
}

document.addEventListener('DOMContentLoaded', init);
