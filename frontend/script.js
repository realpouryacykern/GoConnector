'use strict';

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const DEMO_MODE = new URLSearchParams(location.search).get('demo') === '1' || window.GOCONNECTOR_DEMO === true;
const API = { presence: '/api/presence', files: '/api/files', send: '/api/send', download: '/api/download' };
const THEME_STORAGE_KEY = 'goconnector-theme';
const NAME_STORAGE_KEY = 'goconnector-client-name';
const THEMES = { purple: 'بنفش', blue: 'آبی', green: 'سبز', pink: 'صورتی', red: 'قرمز', gray: 'خاکستری' };

const state = {
  files: [],
  transfers: [],
  clients: [],
  clientId: getClientId(),
  clientName: loadClientName(),
  downloaded: loadDownloadedIds(),
  sending: false,
  demoFiles: makeDemoFiles(),
  demoClients: [{ id: 'demo-client-2', name: 'لپ‌تاپ دوم', ip: '192.168.1.12' }],
};

const fileInput = $('#file-input');
const dropZone = $('#drop-zone');
const selectedFilesWrap = $('#selected-files-wrap');
const selectedFilesEl = $('#selected-files');
const toast = $('#toast');
const toastMessage = $('#toast-message');
let toastTimer = 0;
let heartbeatTimer = 0;
let filesTimer = 0;

function getClientId() {
  try {
    let id = localStorage.getItem('goconnector-client-id');
    if (!id) {
      id = (window.crypto?.randomUUID ? window.crypto.randomUUID() : `gc-${Date.now()}-${Math.random().toString(16).slice(2)}`).replace(/[^a-zA-Z0-9_-]/g, '');
      localStorage.setItem('goconnector-client-id', id);
    }
    return id;
  } catch (_) {
    return `gc-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}

function loadClientName() {
  try { return (localStorage.getItem(NAME_STORAGE_KEY) || 'دستگاه من').slice(0, 32); }
  catch (_) { return 'دستگاه من'; }
}

function loadDownloadedIds() {
  try {
    const value = JSON.parse(localStorage.getItem('goconnector-downloaded') || '[]');
    return new Set(Array.isArray(value) ? value : []);
  } catch (_) { return new Set(); }
}

function saveDownloadedIds() {
  try { localStorage.setItem('goconnector-downloaded', JSON.stringify([...state.downloaded])); } catch (_) {}
}

function makeDemoFiles() {
  const now = Date.now();
  return [
    { id: 'demo-file-1', name: 'Project-Assets.zip', size: 4823441, sender: 'لپ‌تاپ دوم', senderId: 'demo-client-2', uploadedAt: new Date(now - 1000 * 60 * 18).toISOString() },
    { id: 'demo-file-2', name: 'Presentation.pdf', size: 1920000, sender: 'دستگاه من', senderId: 'demo-local', uploadedAt: new Date(now - 1000 * 60 * 52).toISOString() },
  ];
}

function toPersianDigits(value) {
  return String(value).replace(/[0-9]/g, digit => '۰۱۲۳۴۵۶۷۸۹'[Number(digit)]);
}

function formatBytes(bytes) {
  if (Number(bytes) === 0) return '۰ بایت';
  if (!Number.isFinite(Number(bytes)) || Number(bytes) < 0) return '—';
  const units = ['بایت', 'کیلوبایت', 'مگابایت', 'گیگابایت', 'ترابایت'];
  const index = Math.min(Math.floor(Math.log(Number(bytes)) / Math.log(1024)), units.length - 1);
  const amount = Number(bytes) / (1024 ** index);
  return `${toPersianDigits(amount.toFixed(index === 0 ? 0 : 1))} ${units[index]}`;
}

function escapeText(value) {
  return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]);
}

function showToast(message) {
  if (!toast || !toastMessage) return;
  toastMessage.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 4200);
}

function applyTheme(theme, save = true) {
  if (!Object.prototype.hasOwnProperty.call(THEMES, theme)) return;
  document.documentElement.dataset.theme = theme;
  $$('.theme-swatch').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.themeChoice === theme)));
  const currentThemeName = $('#current-theme-name');
  if (currentThemeName) currentThemeName.textContent = THEMES[theme];
  if (save) {
    try { localStorage.setItem(THEME_STORAGE_KEY, theme); } catch (_) {}
  }
}

function initializeThemePicker() {
  let theme = 'purple';
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (Object.prototype.hasOwnProperty.call(THEMES, saved)) theme = saved;
  } catch (_) {}
  applyTheme(theme, false);
  $$('.theme-swatch').forEach(button => button.addEventListener('click', () => {
    applyTheme(button.dataset.themeChoice);
    showToast(`تم ${THEMES[button.dataset.themeChoice]} فعال شد.`);
  }));
}

function updateDeviceNameUI() {
  const safeName = state.clientName || 'دستگاه من';
  ['#header-client-name', '#own-device-name'].forEach(selector => {
    const el = $(selector);
    if (el) el.textContent = safeName;
  });
  const input = $('#device-name-input');
  if (input && input.value !== safeName) input.value = safeName;
}

function saveDeviceName() {
  const input = $('#device-name-input');
  const nextName = (input?.value || '').trim().slice(0, 32);
  if (!nextName) {
    showToast('نام دستگاه نمی‌تواند خالی باشد.');
    if (input) input.value = state.clientName;
    return;
  }
  state.clientName = nextName;
  try { localStorage.setItem(NAME_STORAGE_KEY, nextName); } catch (_) {}
  updateDeviceNameUI();
  showToast('نام دستگاه ذخیره شد.');
  sendHeartbeat();
}

function getFileExtension(name) {
  const dot = String(name || '').lastIndexOf('.');
  return dot > -1 ? String(name).slice(dot + 1, dot + 5).toUpperCase() : 'FILE';
}

function renderSelectedFiles() {
  if (!selectedFilesEl || !selectedFilesWrap) return;
  selectedFilesEl.replaceChildren();
  const total = state.files.reduce((sum, file) => sum + file.size, 0);

  state.files.forEach((file, index) => {
    const row = document.createElement('div');
    row.className = 'file-row';
    const type = document.createElement('div');
    type.className = 'file-type';
    type.textContent = getFileExtension(file.name);
    const info = document.createElement('div');
    info.className = 'file-info';
    const name = document.createElement('strong');
    name.textContent = file.name;
    name.title = file.name;
    const size = document.createElement('span');
    size.textContent = formatBytes(file.size);
    info.append(name, size);
    const remove = document.createElement('button');
    remove.className = 'remove-file';
    remove.type = 'button';
    remove.textContent = '×';
    remove.setAttribute('aria-label', `حذف ${file.name}`);
    remove.addEventListener('click', () => {
      state.files.splice(index, 1);
      renderSelectedFiles();
    });
    row.append(type, info, remove);
    selectedFilesEl.append(row);
  });

  selectedFilesWrap.hidden = state.files.length === 0;
  $('#selected-count').textContent = toPersianDigits(state.files.length);
  $('#total-size').textContent = formatBytes(total);
  $('#send-button').disabled = state.files.length === 0 || state.sending;
}

function addFiles(fileList) {
  const incoming = [...(fileList || [])];
  if (!incoming.length) return;
  let added = 0;
  for (const file of incoming) {
    const duplicate = state.files.some(item => item.name === file.name && item.size === file.size && item.lastModified === file.lastModified);
    if (!duplicate) {
      state.files.push(file);
      added += 1;
    }
  }
  renderSelectedFiles();
  showToast(added ? `${toPersianDigits(added)} فایل به فهرست اضافه شد.` : 'این فایل‌ها از قبل انتخاب شده‌اند.');
}

function updateStats() {
  const mine = state.transfers.filter(item => item.senderId === state.clientId || item.senderId === 'demo-local').length;
  $('#sent-stat').innerHTML = `${toPersianDigits(mine)} <small>فایل</small>`;
  $('#received-stat').innerHTML = `${toPersianDigits(state.downloaded.size)} <small>فایل</small>`;
  $('#device-stat').innerHTML = `${toPersianDigits(state.clients.length || 1)} <small>دستگاه</small>`;
}

function renderTransfers() {
  const list = $('#transfer-list');
  const empty = $('#empty-transfers');
  if (!list || !empty) return;
  list.replaceChildren();
  const query = ($('#file-search')?.value || '').trim().toLocaleLowerCase();
  const visible = state.transfers.filter(item => String(item.name || '').toLocaleLowerCase().includes(query));
  empty.hidden = visible.length > 0;
  list.hidden = visible.length === 0;
  $('#nav-transfer-count').textContent = toPersianDigits(state.transfers.length);

  if (state.transfers.length > 0 && visible.length === 0) {
    empty.hidden = false;
    empty.querySelector('strong').textContent = 'فایلی با این نام پیدا نشد';
    empty.querySelector('span').textContent = 'عبارت دیگری را جست‌وجو کن.';
  } else {
    empty.querySelector('strong').textContent = 'هنوز فایلی اینجا نیست';
    empty.querySelector('span').textContent = 'اولین فایل را ارسال کن تا در این فهرست دیده شود.';
  }

  for (const item of visible) {
    const row = document.createElement('div');
    row.className = 'transfer-item';
    const icon = document.createElement('div');
    icon.className = 'transfer-file-icon';
    icon.textContent = getFileExtension(item.name).slice(0, 3) || '⇄';
    const meta = document.createElement('div');
    meta.className = 'transfer-meta';
    const title = document.createElement('strong');
    title.textContent = item.name || 'فایل بدون نام';
    title.title = item.name || '';
    const description = document.createElement('span');
    const date = item.uploadedAt ? new Date(item.uploadedAt) : new Date();
    const when = Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString('fa-IR', { hour: '2-digit', minute: '2-digit' });
    description.textContent = `${item.sender || 'دستگاه ناشناس'} · ${formatBytes(Number(item.size) || 0)} · ${when}`;
    meta.append(title, description);
    const action = document.createElement('a');
    action.className = 'download-file-button';
    action.href = DEMO_MODE ? '#' : `${API.download}?id=${encodeURIComponent(item.id)}`;
    action.textContent = state.downloaded.has(item.id) ? 'دریافت مجدد' : 'دریافت';
    action.setAttribute('download', item.name || 'download');
    action.addEventListener('click', event => {
      if (DEMO_MODE) {
        event.preventDefault();
        showToast(`حالت پیش‌نمایش: دانلود «${item.name}» فقط نمایشی است.`);
      }
      state.downloaded.add(item.id);
      saveDownloadedIds();
      updateStats();
      action.textContent = 'دریافت مجدد';
    });
    row.append(icon, meta, action);
    list.append(row);
  }
  updateStats();
}

function renderDevices() {
  const container = $('#connected-devices');
  if (!container) return;
  container.replaceChildren();
  const others = state.clients.filter(client => client.id !== state.clientId);
  $('#no-devices').hidden = others.length > 0;
  container.hidden = others.length === 0;

  for (const client of others) {
    const row = document.createElement('div');
    row.className = 'connected-device';
    const avatar = document.createElement('div');
    avatar.className = 'device-avatar remote';
    avatar.textContent = '▣';
    const info = document.createElement('div');
    info.className = 'device-info';
    const name = document.createElement('strong');
    name.textContent = client.name || 'دستگاه دیگر';
    const ip = document.createElement('span');
    ip.textContent = client.ip || 'شبکه محلی';
    info.append(name, ip);
    const status = document.createElement('span');
    status.className = 'device-state connected';
    status.textContent = 'آنلاین';
    row.append(avatar, info, status);
    container.append(row);
  }
  updateStats();
}

function showServerStatus(online) {
  const pill = $('.status-pill');
  if (!pill) return;
  pill.querySelector('span:last-child').textContent = online ? (DEMO_MODE ? 'پیش‌نمایش فعال است' : 'متصل به سرور محلی') : 'ارتباط با سرور قطع است';
  const dot = pill.querySelector('.status-dot');
  if (dot) dot.style.background = online ? 'var(--green)' : 'var(--danger)';
  pill.style.borderColor = online ? 'rgba(99,224,176,.17)' : 'rgba(255,130,150,.25)';
  const message = $('#connection-message');
  if (!message) return;
  message.textContent = online
    ? (DEMO_MODE ? 'این نمای پیش‌نمایش است؛ برای انتقال واقعی، صفحه را از طریق سرور GoConnector باز کن.' : 'این مرورگر به سرور اصلی متصل است. دستگاه دیگر با باز کردن همین آدرس وارد فضای مشترک می‌شود.')
    : 'سرور در دسترس نیست؛ بررسی کن برنامه Go روی لپ‌تاپ اصلی روشن باشد.';
  message.className = `connection-message ${online ? 'success' : 'error'}`;
}

async function sendHeartbeat() {
  if (DEMO_MODE) {
    state.clients = [{ id: state.clientId, name: state.clientName, ip: 'این دستگاه' }, ...state.demoClients];
    renderDevices();
    showServerStatus(true);
    return;
  }
  try {
    const ping = await fetch(API.presence, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id: state.clientId, name: state.clientName }),
      cache: 'no-store',
    });
    if (!ping.ok) throw new Error('presence update failed');
    const response = await fetch(API.presence, { cache: 'no-store' });
    if (!response.ok) throw new Error('presence unavailable');
    const result = await response.json();
    state.clients = Array.isArray(result.clients) ? result.clients : [];
    renderDevices();
    showServerStatus(true);
  } catch (_) {
    showServerStatus(false);
  }
}

async function refreshTransfers() {
  if (DEMO_MODE) {
    state.transfers = [...state.demoFiles].sort((a, b) => new Date(b.uploadedAt) - new Date(a.uploadedAt));
    renderTransfers();
    showServerStatus(true);
    return;
  }
  try {
    const response = await fetch(API.files, { cache: 'no-store' });
    if (!response.ok) throw new Error('files request failed');
    const result = await response.json();
    state.transfers = Array.isArray(result.files) ? result.files : [];
    state.transfers.sort((a, b) => new Date(b.uploadedAt || 0) - new Date(a.uploadedAt || 0));
    renderTransfers();
    showServerStatus(true);
  } catch (_) {
    showServerStatus(false);
  }
}

function sendSelectedFiles() {
  if (!state.files.length || state.sending) return;
  const filesToSend = [...state.files];
  if (DEMO_MODE) {
    state.sending = true;
    $('#send-button').disabled = true;
    $('#send-button').textContent = 'در حال ارسال...';
    window.setTimeout(() => {
      const created = filesToSend.map((file, index) => ({
        id: `demo-upload-${Date.now()}-${index}`,
        name: file.name,
        size: file.size,
        sender: state.clientName,
        senderId: 'demo-local',
        uploadedAt: new Date().toISOString(),
      }));
      state.demoFiles.unshift(...created);
      state.files = [];
      finishSending();
      refreshTransfers();
      showToast(`${toPersianDigits(created.length)} فایل به پیش‌نمایش اضافه شد.`);
    }, 650);
    return;
  }

  const formData = new FormData();
  formData.append('sender', state.clientName);
  formData.append('senderId', state.clientId);
  filesToSend.forEach(file => formData.append('files', file, file.name));

  const xhr = new XMLHttpRequest();
  xhr.open('POST', API.send);
  state.sending = true;
  $('#send-button').disabled = true;
  $('#send-button').textContent = 'در حال ارسال...';

  xhr.upload.addEventListener('progress', event => {
    if (event.lengthComputable) {
      const percent = Math.round(event.loaded / event.total * 100);
      $('#send-button').textContent = `در حال ارسال ${toPersianDigits(percent)}٪`;
    }
  });

  xhr.addEventListener('load', () => {
    let result = {};
    try { result = JSON.parse(xhr.responseText); } catch (_) {}
    if (xhr.status >= 200 && xhr.status < 300 && result.ok) {
      state.files = [];
      finishSending();
      refreshTransfers();
      showToast(`${toPersianDigits(result.count || filesToSend.length)} فایل در فضای مشترک قرار گرفت.`);
    } else {
      finishSending();
      showToast(result.error || 'ارسال فایل ناموفق بود.');
    }
  });
  xhr.addEventListener('error', () => { finishSending(); showToast('ارتباط با سرور قطع شد.'); });
  xhr.addEventListener('abort', () => { finishSending(); showToast('ارسال لغو شد.'); });
  xhr.send(formData);
}

function finishSending() {
  state.sending = false;
  $('#send-button').textContent = 'ارسال به فضای مشترک ←';
  renderSelectedFiles();
}

function initializeNavigation() {
  $$('.nav-link').forEach(link => link.addEventListener('click', () => {
    $$('.nav-link').forEach(item => item.classList.remove('active'));
    link.classList.add('active');
  }));
}

function initializeFilePicker() {
  $('#browse-button').addEventListener('click', event => {
    event.stopPropagation();
    fileInput.click();
  });
  dropZone.addEventListener('click', event => {
    if (!event.target.closest('button')) fileInput.click();
  });
  dropZone.addEventListener('keydown', event => {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      fileInput.click();
    }
  });
  fileInput.addEventListener('change', event => {
    addFiles(event.target.files);
    fileInput.value = '';
  });
  ['dragenter', 'dragover'].forEach(name => dropZone.addEventListener(name, event => {
    event.preventDefault();
    dropZone.classList.add('drag-over');
  }));
  ['dragleave', 'drop'].forEach(name => dropZone.addEventListener(name, event => {
    event.preventDefault();
    dropZone.classList.remove('drag-over');
  }));
  dropZone.addEventListener('drop', event => addFiles(event.dataTransfer.files));
}

function initializeActions() {
  $('#clear-files').addEventListener('click', () => { state.files = []; renderSelectedFiles(); });
  $('#send-button').addEventListener('click', sendSelectedFiles);
  $('#refresh-devices').addEventListener('click', sendHeartbeat);
  $('#discover-button').addEventListener('click', sendHeartbeat);
  $('#refresh-transfers').addEventListener('click', refreshTransfers);
  $('#file-search').addEventListener('input', renderTransfers);
  $('#save-device-name').addEventListener('click', saveDeviceName);
  $('#device-name-input').addEventListener('keydown', event => { if (event.key === 'Enter') saveDeviceName(); });
  $('#help-button').addEventListener('click', () => showToast('هر دو لپ‌تاپ باید به یک شبکه محلی وصل باشند و آدرس سرور GoConnector را در مرورگر باز کنند.'));
  $('#toast-close').addEventListener('click', () => toast.classList.remove('show'));
}

function initialize() {
  initializeThemePicker();
  initializeNavigation();
  initializeFilePicker();
  initializeActions();
  updateDeviceNameUI();
  renderSelectedFiles();
  showServerStatus(false);
  sendHeartbeat();
  refreshTransfers();
  heartbeatTimer = window.setInterval(sendHeartbeat, 10000);
  filesTimer = window.setInterval(refreshTransfers, 3000);
}

window.addEventListener('beforeunload', () => {
  window.clearInterval(heartbeatTimer);
  window.clearInterval(filesTimer);
});

document.addEventListener('DOMContentLoaded', initialize);
