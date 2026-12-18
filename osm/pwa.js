/* Penghubung aplikasi HP (GitHub Pages) ke backend Google Apps Script.
   Meniru google.script.run lewat fetch POST, menyimpan data terakhir untuk dibuka saat sinyal hilang,
   mendaftarkan service worker, dan menangani tombol Pasang di HP. */
(function () {
  'use strict';
  var APP = window.PWA_APP || 'app';
  var KEY_URL = APP + ':gasUrl', KEY_DATA = APP + ':data:';
  var CACHE_FN = { muatSemua: 1, segarkan: 1 };
  var qs = new URLSearchParams(location.search), qUrl = qs.get('gas');
  var sah = function (u) { return /^https:\/\/script\.google\.com\/macros\/s\/[\w-]+\/exec$/.test(String(u || '').trim()); };
  if (sah(qUrl)) { try { localStorage.setItem(KEY_URL, qUrl.trim()); } catch (e) {} history.replaceState(null, '', location.pathname + location.hash); }
  function gasUrl() { var c = window.GAS_URL; if (sah(c)) return c.trim(); try { var s = localStorage.getItem(KEY_URL); if (sah(s)) return s; } catch (e) {} return ''; }

  function panggil(fn, args) {
    var url = gasUrl();
    if (!url) return Promise.reject(new Error('Alamat server belum diisi.'));
    var ctl = window.AbortController ? new AbortController() : null, t = ctl && setTimeout(function () { ctl.abort(); }, 90000);
    return fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({ rpc: fn, args: args }), signal: ctl && ctl.signal })
      .then(function (r) { if (!r.ok) throw new Error('Server menjawab ' + r.status + '.'); return r.json(); })
      .then(function (j) {
        if (!j || j.ok !== true) throw new Error((j && j.pesan) || 'Server menolak permintaan.');
        if (CACHE_FN[fn]) { try { localStorage.setItem(KEY_DATA + 'muatSemua', JSON.stringify({ at: Date.now(), v: j.hasil })); } catch (e) {} banner(''); }
        return j.hasil;
      }, function (err) {
        if (CACHE_FN[fn]) {
          try {
            var c = JSON.parse(localStorage.getItem(KEY_DATA + 'muatSemua') || 'null');
            if (c) { banner('Tidak ada sinyal. Menampilkan data tersimpan dari ' + new Date(c.at).toLocaleString('id-ID') + '.'); return c.v; }
          } catch (e) {}
        }
        throw (err && err.name === 'AbortError') ? new Error('Server terlalu lama menjawab. Coba lagi.') : (err instanceof TypeError ? new Error('Tidak ada sinyal internet. Coba lagi.') : err);
      })
      .finally(function () { if (t) clearTimeout(t); });
  }
  function runner(ok, no) {
    return new Proxy({}, {
      get: function (_, k) {
        if (k === 'withSuccessHandler') return function (h) { return runner(h, no); };
        if (k === 'withFailureHandler') return function (h) { return runner(ok, h); };
        if (k === 'withUserObject') return function () { return runner(ok, no); };
        return function () { var a = [].slice.call(arguments); panggil(String(k), a).then(function (v) { ok && ok(v); }, function (e) { no && no(e); }); };
      }
    });
  }
  window.google = window.google || {};
  window.google.script = { run: runner(null, null), host: { close: function () {}, setHeight: function () {}, setWidth: function () {} } };

  function banner(t) {
    var b = document.getElementById('pwaBanner');
    if (!b) { if (!t || !document.body) return; b = document.createElement('div'); b.id = 'pwaBanner'; b.setAttribute('role', 'status'); b.style.cssText = 'position:sticky;top:0;z-index:70;background:#FEF3C7;color:#92400E;font:600 13px/1.4 Inter,Segoe UI,Roboto,Arial,sans-serif;padding:8px 12px;text-align:center'; document.body.insertBefore(b, document.body.firstChild); }
    b.textContent = t; b.hidden = !t;
  }
  window.addEventListener('online', function () { banner(''); });
  window.addEventListener('offline', function () { banner('Tidak ada sinyal internet. Data yang tampil adalah data tersimpan terakhir.'); });

  function setup() {
    var w = document.createElement('div');
    w.style.cssText = 'position:fixed;inset:0;z-index:80;background:#0F172A;color:#F8FAFC;display:flex;align-items:center;justify-content:center;padding:20px;font:15px/1.5 Inter,Segoe UI,Roboto,Arial,sans-serif';
    w.innerHTML = '<form style="width:min(440px,100%);display:grid;gap:12px"><h1 style="margin:0;font-size:20px">Sambungkan ke server</h1>' +
      '<p style="margin:0;color:#CBD5E1">Tempel link Web App Apps Script (berakhiran <b>/exec</b>). Cukup sekali di HP ini. Pemilik app juga bisa mengisinya di berkas <b>config.js</b> supaya semua HP langsung tersambung.</p>' +
      '<input name="u" type="url" inputmode="url" required placeholder="https://script.google.com/macros/s/…/exec" style="font:16px Inter,sans-serif;padding:12px;border-radius:8px;border:1px solid #475569;background:#111827;color:#F8FAFC;min-height:48px">' +
      '<p id="pwaErr" style="margin:0;color:#F87171;min-height:1.5em"></p><button style="min-height:48px;border:0;border-radius:8px;background:#F59E0B;color:#0F172A;font:700 16px Inter,sans-serif">Simpan dan buka</button></form>';
    w.querySelector('form').onsubmit = function (e) { e.preventDefault(); var u = w.querySelector('input').value.trim(); if (!sah(u)) { w.querySelector('#pwaErr').textContent = 'Link harus berbentuk https://script.google.com/macros/s/…/exec'; return; } localStorage.setItem(KEY_URL, u); location.reload(); };
    document.body.appendChild(w);
  }

  var tunda = null;
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); tunda = e; });
  window.addEventListener('appinstalled', function () { tunda = null; var b = document.getElementById('instBtn'); if (b) b.hidden = true; });
  // Tombol Pasang di HP: bila Chrome siap memasang, langsung tampilkan dialog instal; bila tidak, tampilkan langkah manual.
  document.addEventListener('click', function (e) {
    var b = e.target && e.target.closest && e.target.closest('#instBtn');
    if (!b || !tunda) return;
    e.stopImmediatePropagation(); e.preventDefault();
    tunda.prompt(); tunda.userChoice.then(function (r) { if (r.outcome === 'accepted') b.hidden = true; tunda = null; });
  }, true);

  document.addEventListener('DOMContentLoaded', function () { if (!gasUrl()) setup(); });
  if ('serviceWorker' in navigator) window.addEventListener('load', function () { navigator.serviceWorker.register('./sw.js').catch(function () {}); });
})();
