/* Smoke test for Rumah: runs app.js with a minimal DOM stub and checks the PWA manifest. */
'use strict';

const fs = require('fs');
const path = require('path');
const assert = require('assert');

function createElement(id) {
  return {
    id,
    textContent: '',
    innerHTML: '',
    className: '',
    value: '',
    dataset: {},
    classList: { add() {}, remove() {}, toggle() {} },
    addEventListener() {},
    querySelector() { return createElement('sub'); },
    querySelectorAll() { return []; },
    appendChild() {},
    showModal() {},
  };
}

const elements = new Map();
const getElement = (sel) => {
  if (!elements.has(sel)) elements.set(sel, createElement(sel));
  return elements.get(sel);
};

const storage = new Map();

global.document = {
  querySelector: getElement,
  querySelectorAll: () => [],
};
global.localStorage = {
  getItem: (k) => (storage.has(k) ? storage.get(k) : null),
  setItem: (k, v) => storage.set(k, String(v)),
};
global.location = { hostname: '127.0.0.1' };
global.fetch = () => Promise.reject(new Error('offline during test'));
global.setInterval = () => 0;

require(path.join(__dirname, '..', 'app.js'));

setTimeout(() => {
  assert.match(getElement('#clock').textContent, /^\d{2}:\d{2}$/, 'clock renders HH:MM');
  assert.strictEqual(getElement('#hostLine').textContent, 'Host: 127.0.0.1', 'host line shows location hostname');
  assert.strictEqual((getElement('#grid').innerHTML.match(/class="service-card"/g) || []).length, 10, '10 service cards render');
  assert.strictEqual(getElement('#netLed').className, 'led off', 'status LED is off when nothing responds');
  console.log('rumah smoke test: OK');
}, 100);

// PWA manifest must be valid JSON and point at files that exist.
const manifestPath = path.join(__dirname, '..', 'manifest.webmanifest');
const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
assert.ok(manifest.name && manifest.short_name, 'manifest has a name and short name');
assert.strictEqual(manifest.start_url, '/', 'manifest start_url is /');
for (const icon of manifest.icons || []) {
  assert.ok(fs.existsSync(path.join(__dirname, '..', icon.src)), `manifest icon exists: ${icon.src}`);
}
