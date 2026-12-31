(function () {
  // The project is stored encrypted (AES-256). The password is never kept in this site; it only unlocks the file in your browser.
  var form = document.querySelector('[data-lock]'); if (!form) return;
  var p = form.dataset.lock.split('|'), inp = form.querySelector('input'), btn = form.querySelector('button'), msg = document.getElementById('lk-m'), KEEP = 'project-key-' + p[0];
  var un = function (s) { return Uint8Array.from(atob(s), function (c) { return c.charCodeAt(0); }); };
  var dec = function (k, b) { return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.slice(0, 12) }, k, b.slice(12)); };
  function say(t, bad) { msg.textContent = t; msg.className = bad ? 'no' : ''; inp.setAttribute('aria-invalid', bad ? 'true' : 'false'); }
  function busy(on) { btn.disabled = on; inp.readOnly = on; }
  function open(raw) {
    return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['decrypt']).then(function (k) {
      return dec(k, un(p[2])).then(function () {
        try { sessionStorage.setItem(KEEP, btoa(String.fromCharCode.apply(null, new Uint8Array(raw)))); } catch (e) {}
        say('Opening the project\u2026');
        return fetch('project.bin').then(function (r) { if (!r.ok) throw new Error('load'); return r.arrayBuffer(); })
          .then(function (b) { return dec(k, new Uint8Array(b)); }).then(show);
      });
    });
  }
  function show(buf) {
    var n = new DataView(buf).getUint32(0), d = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, n))), at = 4 + n, map = {};
    d.files.forEach(function (f) { map[f[0]] = URL.createObjectURL(new Blob([buf.slice(at, at + f[2])], { type: f[1] })); at += f[2]; });
    var html = d.html.replace(/\.\.\/assets\/((?:fs|case)\/[\w\-.]+)/g, function (m, f) { return map[f] || m; });
    document.open(); document.write(html); document.close(); scrollTo(0, 0);
  }
  function fail(e) {
    busy(false);
    if (e && e.name === 'OperationError') { say('That password isn\u2019t right. Please check it and try again.', true); inp.select(); }
    else say('Something went wrong while opening this. Please refresh and try again.', true);
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault(); var v = inp.value.trim();
    if (!v) { say('Enter the password first.', true); inp.focus(); return; }
    busy(true); say('Checking\u2026');
    crypto.subtle.importKey('raw', new TextEncoder().encode(v), 'PBKDF2', false, ['deriveBits'])
      .then(function (k) { return crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: un(p[0]), iterations: +p[1] }, k, 256); })
      .then(open).catch(fail);
  });
  // Already opened in this tab: no need to ask twice
  var had; try { had = sessionStorage.getItem(KEEP); } catch (e) {}
  if (had) { busy(true); say('Opening the project\u2026'); open(un(had).buffer).catch(function () { try { sessionStorage.removeItem(KEEP); } catch (e) {} busy(false); say(''); }); }
})();
