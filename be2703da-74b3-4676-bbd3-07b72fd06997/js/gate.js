// Password gate. The season data ships encrypted (js/data.enc.js); nothing readable
// about the club is in this repo until the right password decrypts it in the browser.
(function () {
  'use strict';
  var STORE = 'gblc.key.v1';
  var box = window.GBLC_LOCKED;
  var form = document.getElementById('gate-form');
  var input = document.getElementById('gate-pw');
  var remember = document.getElementById('gate-remember');
  var err = document.getElementById('gate-err');
  var btn = document.getElementById('gate-btn');
  var gate = document.getElementById('gate');

  function unb64(s) { var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function b64(u) { var s = ''; u = new Uint8Array(u); for (var i = 0; i < u.length; i++) s += String.fromCharCode(u[i]); return btoa(s); }

  function derive(password) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']).then(function (base) {
      return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: unb64(box.salt), iterations: box.iter },
        base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
    });
  }
  function open(key) {
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(box.iv) }, key, unb64(box.ct)).then(function (pt) {
      return new TextDecoder().decode(pt);
    });
  }
  function start(text) {
    // data.js only assigns window.GBLC; run it, then load the app.
    new Function(text)();
    gate.hidden = true;
    document.body.classList.remove('locked');
    var s = document.createElement('script');
    s.src = 'js/app.js';
    document.body.appendChild(s);
  }
  function saved() { try { return localStorage.getItem(STORE); } catch (e) { return null; } }
  function save(k) { try { localStorage.setItem(STORE, k); } catch (e) {} }
  function forget() { try { localStorage.removeItem(STORE); } catch (e) {} }

  if (!box || !window.crypto || !crypto.subtle) {
    err.textContent = 'This browser can’t unlock the page. Try an up-to-date Safari or Chrome.';
    btn.disabled = true;
    return;
  }

  // Lock again (forget this device): add ?lock to the address.
  if (/[?&]lock\b/.test(location.search)) forget();

  // A remembered device skips the gate (the stored key is tied to this salt, so a new password logs everyone out).
  var k = saved();
  if (k) {
    var parts = k.split('.');
    if (parts[0] === box.salt) {
      crypto.subtle.importKey('raw', unb64(parts[1]), 'AES-GCM', false, ['decrypt'])
        .then(open).then(start).catch(function () { forget(); input.focus(); });
    } else { forget(); }
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var pw = input.value.trim();
    if (!pw) { err.textContent = 'Enter the club password.'; input.focus(); return; }
    err.textContent = '';
    btn.disabled = true; btn.textContent = 'Unlocking…';
    var keyRef;
    derive(pw).then(function (key) { keyRef = key; return open(key); }).then(function (text) {
      if (remember.checked) {
        return crypto.subtle.exportKey('raw', keyRef).then(function (raw) { save(box.salt + '.' + b64(raw)); return text; });
      }
      return text;
    }).then(start).catch(function () {
      err.textContent = 'That’s not it. Check the password and try again.';
      btn.disabled = false; btn.textContent = 'Unlock';
      input.select();
    });
  });
})();
