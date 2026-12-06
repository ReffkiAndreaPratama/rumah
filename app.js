/* Rumah - launcher semua tool */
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
  ];

  const HOST_KEY = 'rumahHost';
  const $ = (sel) => document.querySelector(sel);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));

  let host = localStorage.getItem(HOST_KEY) || location.hostname;

  let toastTimer = null;
  function toast(message, isError) {
    const el = $('#toast');
    el.textContent = message;
    el.classList.toggle('error', !!isError);
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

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

  async function render() {
    $('#hostLine').textContent = 'Host: ' + host;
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

  $('#settingsBtn').addEventListener('click', () => {
    $('#hostInput').value = host;
    $('#hostDialog').showModal();
  });

  $('#hostDialog').querySelector('form').addEventListener('submit', (e) => {
    if (!e.submitter || e.submitter.value !== 'save') return;
    const value = $('#hostInput').value.trim().replace(/^https?:\/\//, '').replace(/\/$/, '');
    if (!value) return;
    host = value;
    localStorage.setItem(HOST_KEY, host);
    render();
    toast('Host diganti: ' + host);
  });

  function tickClock() {
    const now = new Date();
    $('#clock').textContent = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0');
  }

  tickClock();
  setInterval(tickClock, 15000);
  render();
  setInterval(render, 15000);
})();
