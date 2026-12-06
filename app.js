/* Rumah - launcher semua tool + kontrol suite + notifikasi */
(function () {
  'use strict';

  // Service yang dikenal. api: path untuk cek status (harus mengizinkan CORS).
  const SERVICES = [
    { id: 'deck', name: 'Phone Stream Deck', desc: 'HP jadi stream deck untuk PC', port: 8735, api: '/api/info', accent: '#8df3ff' },
    { id: 'toolbox', name: 'PC Toolbox', desc: 'Kirim file, clipboard, monitor, kontrol PC', port: 8740, api: '/api/info', accent: '#c9f45f' },
    { id: 'hub', name: 'IOT Hub', desc: 'Sensor & relay ESP32 + aturan otomasi', port: 8745, api: '/api/info', accent: '#ffe66d' },
    { id: 'board', name: 'Family Board', desc: 'Papan keluarga: jam, kalender, cuaca, pesan', port: 8090, api: null, accent: '#ff9de2' },
    { id: 'photo', name: 'Photo Backup', desc: 'Backup foto HP ke PC lewat Wi-Fi', port: 8748, api: '/api/info', accent: '#ff9de2' },
    { id: 'voice', name: 'Voice Assistant', desc: 'Bicara di HP, dijawab model lokal', port: 8752, api: null, accent: '#8df3ff' },
    { id: 'launcher', name: 'ROM Launcher', desc: 'Pilih game & jalankan RetroArch di STB', port: 8760, api: null, accent: '#c9f45f' },
    { id: 'gallery', name: 'Photo Gallery', desc: 'Lihat foto yang sudah di-backup', port: 8755, api: '/api/info', accent: '#8df3ff' },
    { id: 'vault', name: 'Vault', desc: 'Rahasia terenkripsi (PIN)', port: 8757, api: '/api/info', accent: '#ffe66d' },
    { id: 'chat', name: 'LAN Chat', desc: 'Chat keluarga di Wi-Fi rumah', port: 8762, api: '/api/info', accent: '#c9f45f' },
  ];

  const HOST_KEY = 'rumahHost';
  const SEEN_KEY = 'rumahSeenNotifs';
  const SETTINGS_KEY = 'rumahSettings';
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  let host = localStorage.getItem(HOST_KEY) || location.hostname;
  let settings = loadSettings();

  function loadSettings() {
    try {
      const raw = localStorage.getItem(SETTINGS_KEY);
      if (raw) return Object.assign({ suitePort: 8096, toolboxPort: 8740 }, JSON.parse(raw));
    } catch (err) { /* diabaikan */ }
    return { suitePort: 8096, toolboxPort: 8740 };
  }
  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (err) { /* diabaikan */ }
  }

  let toastTimer = null;
  function toast(message, isError) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.toggle('error', !!isError);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  // ---------------- kartu layanan ----------------
  async function checkStatus(service) {
    if (!service.api) return 'unknown';
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 2500);
      const res = await fetch(`http://${host}:${service.port}${service.api}`, { cache: 'no-store', signal: controller.signal });
      clearTimeout(timer);
      return res.ok ? 'online' : 'offline';
    } catch (err) {
      return 'offline';
    }
  }

  async function renderGrid() {
    const grid = $('#grid');
    grid.innerHTML = SERVICES.map((s) => `
      <a class="service-card" href="http://${esc(host)}:${s.port}/" target="_blank" rel="noopener" style="--accent:${s.accent}" data-id="${s.id}">
        <span class="card-top">
          <span class="dot unknown" data-dot="${s.id}"></span>
          <span class="port">:${s.port}</span>
        </span>
        <span class="name">${esc(s.name)}</span>
        <span class="desc">${esc(s.desc)}</span>
        <span class="open">Buka →</span>
      </a>`).join('');

    let anyOnline = false;
    for (const service of SERVICES) {
      const status = await checkStatus(service);
      if (status === 'online') anyOnline = true;
      const dot = document.querySelector(`[data-dot="${service.id}"]`);
      if (dot) dot.className = 'dot ' + status;
    }
    $('#netLed').className = 'led' + (anyOnline ? ' on' : ' off');
  }

  // ---------------- kontrol suite ----------------
  async function suiteCall(url, body) {
    const res = await fetch(`http://${host}:${settings.suitePort}${url}`, {
      method: body ? 'POST' : 'GET',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      cache: 'no-store',
    });
    if (!res.ok) throw new Error('HTTP ' + res.status);
    return res.json();
  }

  async function loadSuite() {
    const target = $('#suiteList');
    try {
      const data = await suiteCall('/api/status');
      const services = data.services || [];
      target.innerHTML = services.map((s) => `
        <span class="suite-item">
          <span class="dot ${s.running ? 'online' : 'offline'}"></span>
          ${esc(s.name)} <span class="p">:${s.port}</span>
        </span>`).join('') || '<p class="empty">Tidak ada layanan.</p>';
    } catch (err) {
      target.innerHTML = '<p class="empty">API suite tidak jalan (Start-SuiteApi.bat di PC).</p>';
    }
  }

  async function suiteAction(url) {
    try {
      await suiteCall(url, {});
      toast('Perintah dikirim');
      setTimeout(loadSuite, 900);
    } catch (err) {
      toast('Gagal: API suite tidak merespons', true);
    }
  }

  $('#startAllBtn').addEventListener('click', () => suiteAction('/api/start'));
  $('#stopAllBtn').addEventListener('click', () => suiteAction('/api/stop'));

  // ---------------- notifikasi PC -> HP ----------------
  let seen = new Set();
  try { seen = new Set(JSON.parse(localStorage.getItem(SEEN_KEY) || '[]')); } catch (err) { seen = new Set(); }
  let firstNotifLoad = true;

  function notifKey(n) { return (n.time || '') + '|' + (n.title || '') + '|' + (n.text || ''); }

  function saveSeen() {
    try { localStorage.setItem(SEEN_KEY, JSON.stringify([...seen].slice(-100))); } catch (err) { /* diabaikan */ }
  }

  async function loadNotifications() {
    try {
      const res = await fetch(`http://${host}:${settings.toolboxPort}/api/notifications`, { cache: 'no-store' });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const data = await res.json();
      const list = data.notifications || [];
      const fresh = list.filter((n) => !seen.has(notifKey(n)));
      list.forEach((n) => seen.add(notifKey(n)));
      if (fresh.length && !firstNotifLoad) {
        fresh.slice(0, 3).forEach((n) => {
          toast('🔔 ' + (n.title || 'Notifikasi') + ': ' + (n.text || ''), false);
          if ('Notification' in window && Notification.permission === 'granted') {
            try { new Notification(n.title || 'Notifikasi PC', { body: n.text || '' }); } catch (err) { /* diabaikan */ }
          }
        });
      }
      firstNotifLoad = false;
      saveSeen();
      $('#notifFeed').innerHTML = list.slice(0, 6).map((n) =>
        `<div class="notif-row"><b>${esc(n.title)}</b> <span class="time">${esc(n.time)}</span><br>${esc(n.text)}</div>`).join('')
        || '<p class="empty">Belum ada.</p>';
    } catch (err) {
      $('#notifFeed').innerHTML = '<p class="empty">PC Toolbox tidak merespons.</p>';
    }
  }

  $('#notifPermBtn').addEventListener('click', async () => {
    if (!('Notification' in window)) { toast('Browser ini tidak mendukung notifikasi', true); return; }
    const perm = await Notification.requestPermission();
    toast(perm === 'granted' ? 'Notifikasi browser aktif' : 'Notifikasi ditolak browser', perm !== 'granted');
  });

  // ---------------- pengaturan ----------------
  const dialog = $('#hostDialog');
  $('#settingsBtn').addEventListener('click', () => {
    $('#hostInput').value = host;
    $('#suitePortInput').value = settings.suitePort;
    $('#toolboxPortInput').value = settings.toolboxPort;
    dialog.showModal();
  });

  dialog.querySelector('form').addEventListener('submit', (e) => {
    if (!e.submitter || e.submitter.value !== 'save') return;
    const value = $('#hostInput').value.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (value) {
      host = value;
      localStorage.setItem(HOST_KEY, host);
    }
    settings.suitePort = Number($('#suitePortInput').value) || 8096;
    settings.toolboxPort = Number($('#toolboxPortInput').value) || 8740;
    saveSettings();
    refreshAll();
    toast('Setelan disimpan');
  });

  function refreshAll() {
    $('#hostLine').textContent = 'Host: ' + host;
    renderGrid();
    loadSuite();
    loadNotifications();
  }

  function tickClock() {
    const now = new Date();
    $('#clock').textContent = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  }

  tickClock();
  setInterval(tickClock, 15000);
  refreshAll();
  setInterval(renderGrid, 15000);
  setInterval(loadSuite, 5000);
  setInterval(loadNotifications, 6000);
})();
