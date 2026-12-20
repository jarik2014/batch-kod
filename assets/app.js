(function () {
  'use strict';
  var E = window.BatchKodEngine;
  var API = 'https://cosmescan-vision.guillaumefric0.workers.dev/v1';
  var CACHE_KEY = 'batchkod_cache_v1';

  function $(s, r) { return (r || document).querySelector(s); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  var form = $('#check-form');
  var brandInput = $('#brand');
  var codeInput = $('#code');
  var listEl = $('#brand-list');
  var resultEl = $('#result');
  if (!form) return;

  var byLabel = {};
  function addOption(label) {
    if (!listEl) return;
    var o = document.createElement('option');
    o.value = label;
    listEl.appendChild(o);
  }
  E.POPULAR.forEach(function (b) { byLabel[E.normKey(b.label)] = b.id; addOption(b.label); });

  var searchCache = {};
  var searchTimer = null;
  brandInput.addEventListener('input', function () {
    var q = brandInput.value.trim();
    if (q.length < 3) return;
    if (byLabel[E.normKey(q)]) return;
    clearTimeout(searchTimer);
    searchTimer = setTimeout(function () { searchBrands(q); }, 600);
  });

  function searchBrands(q) {
    var key = q.toLowerCase();
    if (searchCache[key] !== undefined) { renderSearchResults(searchCache[key]); return; }
    fetch(API + '/brands?q=' + encodeURIComponent(q) + '&limit=8')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var arr = (d && d.brands) || [];
        searchCache[key] = arr;
        renderSearchResults(arr);
      })
      .catch(function () {});
  }

  function renderSearchResults(arr) {
    arr.forEach(function (b) {
      byLabel[E.normKey(b.name)] = b.id;
      byLabel[E.normKey(b.id)] = b.id;
      addOption(b.name);
    });
  }

  function resolveBrand(text) {
    var k = E.normKey(text);
    if (byLabel[k]) return byLabel[k];
    var nq = E.normalizeQuery(text);
    if (byLabel[E.normKey(nq)]) return byLabel[E.normKey(nq)];
    return nq || null;
  }

  function readCache() {
    try { return JSON.parse(localStorage.getItem(CACHE_KEY) || '{}'); } catch (e) { return {}; }
  }
  function saveCache(k, v) {
    try {
      var c = readCache(); c[k] = v;
      var keys = Object.keys(c);
      if (keys.length > 60) delete c[keys[0]];
      localStorage.setItem(CACHE_KEY, JSON.stringify(c));
    } catch (e) {}
  }

  function renderError(msg) {
    resultEl.innerHTML = '';
    resultEl.appendChild(el('div', 'result-card bad', msg));
  }

  function addRow(dl, k, v) {
    var row = el('div', 'result-row');
    row.appendChild(el('dt', '', k));
    row.appendChild(el('dd', '', v));
    dl.appendChild(row);
  }

  function renderResult(d, code) {
    var p = E.parseDecode(d);
    resultEl.innerHTML = '';
    if (!p) { renderError('Не вдалося розібрати відповідь сервісу. Спробуйте ще раз.'); return; }

    var card = el('div', 'result-card ' + p.cls);
    var head = el('div', 'result-head');
    head.appendChild(el('span', 'badge ' + p.cls, p.status));
    head.appendChild(el('span', 'result-brand', p.brand + ' · ' + code));
    card.appendChild(head);

    var dl = el('dl', 'result-grid');
    addRow(dl, 'Дата виробництва', p.production || '—');
    addRow(dl, 'Вік продукту', p.age || '—');
    addRow(dl, 'Термін придатності', p.expiry ? 'до ' + p.expiry : '—');
    addRow(dl, 'Після відкриття (PAO)', p.pao ? p.pao + ' міс' : '—');
    card.appendChild(dl);

    if (p.cloned) card.appendChild(el('p', 'result-warn', 'Увага: цей код траплявся у відомих підробках. Будьте обережні.'));
    if (p.recalls > 0) card.appendChild(el('p', 'result-warn', 'Є відкликання партії (' + p.recalls + ') — перевірте на сайті виробника.'));

    card.appendChild(el('p', 'result-note',
      'Дата орієнтовна: виробники іноді змінюють формат кодів. Завжди звіряйтеся з датою на упаковці. ' +
      'Батч-код не підтверджує оригінальність продукту.'));

    resultEl.appendChild(card);
  }

  var busy = false;
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    if (busy) return;
    var brandText = brandInput.value.trim();
    var code = codeInput.value.trim().replace(/\s+/g, '').toUpperCase();
    if (!brandText || !code) return;

    var id = resolveBrand(brandText);
    if (!id) { renderError('Вкажіть бренд.'); return; }

    var cacheKey = id + '|' + code;
    var c = readCache();
    if (c[cacheKey]) { renderResult(c[cacheKey], code); return; }

    busy = true;
    resultEl.innerHTML = '';
    resultEl.appendChild(el('div', 'result-card neutral', 'Перевіряємо…'));

    fetch(API + '/decode?brand=' + encodeURIComponent(id) + '&code=' + encodeURIComponent(code))
      .then(function (r) {
        return r.json().then(function (d) { return { ok: r.ok, status: r.status, d: d }; });
      })
      .then(function (res) {
        busy = false;
        var d = res.d;
        if (res.ok && d && d.brand && !d.error) {
          saveCache(cacheKey, d);
          renderResult(d, code);
        } else if (res.status === 403 || res.status === 429) {
          renderError('Забагато запитів поспіль. Зачекайте хвилину і спробуйте ще раз.');
        } else if (d && d.error) {
          renderError('Не вдалося розпізнати код для цього бренду. Перевірте бренд і код (без пробілів) або спробуйте інший код з упаковки.');
        } else {
          renderError('Сервіс тимчасово недоступний. Спробуйте пізніше.');
        }
      })
      .catch(function () {
        busy = false;
        renderError('Немає звʼязку з сервісом перевірки. Перевірте інтернет і спробуйте ще раз.');
      });
  });

  document.querySelectorAll('.chip').forEach(function (btn) {
    btn.addEventListener('click', function () {
      brandInput.value = btn.getAttribute('data-brand') || '';
      codeInput.value = btn.getAttribute('data-code') || '';
      form.dispatchEvent(new Event('submit', { cancelable: true }));
    });
  });
})();
