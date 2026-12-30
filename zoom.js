/* Tap to enlarge: shows necklace photos and message cards full screen, with the card's words in large type.
   Used by the product pages (loaded by product.js) and by order.html.
   HA_ZOOM(list, start): list = [{ src, alt, title, words, sign, goText, go, edit }]. edit adds a small "Edit this card" choice. Only src is required. */
(function () {
  var css = '.hz{position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;background:#120e08;color:#f6eedd;overflow:hidden;font-family:Montserrat,Arial,sans-serif}' +
    '.hz[open]{display:flex;flex-direction:column}.hz::backdrop{background:rgba(0,0,0,.6)}' +
    '.hz *{box-sizing:border-box}' +
    '.hz-top{flex:none;display:flex;align-items:center;justify-content:space-between;gap:12px;padding:8px 10px 8px 18px}' +
    '.hz-n{font-size:14px;color:#d9ccb0}' +
    '.hz button{margin:0;width:auto;box-shadow:none;font-family:inherit;cursor:pointer}' +
    '.hz .hz-x{min-height:46px;padding:10px 18px;border:1px solid #6b5f49;border-radius:999px;background:none;color:#f6eedd;font-size:15px;font-weight:500}' +
    '.hz-body{flex:1;min-height:0;overflow:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;display:flex;flex-direction:column}' +
    '.hz-in{margin:auto;width:100%;display:flex;flex-direction:column;align-items:center}' +
    '.hz-pic{display:block;width:min(100%,calc(100vh - 150px),1000px);height:auto;cursor:zoom-in}' +
    '.hz.is-card .hz-pic{width:min(100%,calc(100vh - 365px),700px);min-width:min(100%,330px)}' +
    '.hz.is-big .hz-in{width:max-content;margin:0;display:block}.hz.is-big .hz-pic{width:220vw;max-width:1500px;cursor:zoom-out}' +
    '.hz-words{max-width:640px;padding:18px 22px 6px;text-align:center}' +
    '.hz-words h2{margin:0 0 10px;font:700 22px/1.25 "Playfair Display",Georgia,serif;color:#d9b65a}' +
    '.hz-words p{margin:0;font-size:17px;line-height:1.6}.hz-words p.hz-sign{margin-top:10px;color:#d9b65a}' +
    '.hz-foot{flex:none;display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 10px;padding:10px 14px calc(6px + env(safe-area-inset-bottom,0px))}' +
    '.hz .hz-a{flex:none;width:50px;height:50px;padding:0;border:1px solid #6b5f49;border-radius:50%;background:none;color:#f6eedd;display:grid;place-items:center}' +
    '.hz .hz-go{flex:1 1 0;max-width:340px;min-height:52px;padding:12px 18px;border:0;border-radius:999px;background:linear-gradient(135deg,#d4af37,#b8860b);color:#1a1200;font-size:16px;font-weight:600}' +
    '.hz .hz-edit{order:9;flex:0 0 100%;min-height:44px;padding:8px 10px;border:0;background:none;color:#f1d98c;font-size:15px;font-weight:500;text-decoration:underline;text-underline-offset:4px}' +
    '.hz button:focus-visible{outline:3px solid #f1d98c;outline-offset:2px}.hz [hidden]{display:none!important}' +
    '.hz.is-big .hz-words{display:none}';
  var box, L = [], at = 0, back = null, oldOverflow = '';
  function el(tag, cls, text) { var e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; }
  function arrow(d) { return '<svg width="22" height="22" viewBox="0 0 22 22" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>'; }

  function build() {
    var st = el('style'); st.textContent = css; document.head.appendChild(st);
    box = el('dialog', 'hz'); box.setAttribute('aria-label', 'Larger picture');
    var top = el('div', 'hz-top'); box.n = el('span', 'hz-n'); box.x = el('button', 'hz-x', 'Close'); box.x.type = 'button';
    top.appendChild(box.n); top.appendChild(box.x);
    box.body = el('div', 'hz-body'); var inn = el('div', 'hz-in');
    box.pic = el('img', 'hz-pic'); box.words = el('div', 'hz-words');
    inn.appendChild(box.pic); inn.appendChild(box.words); box.body.appendChild(inn);
    var foot = el('div', 'hz-foot');
    box.prev = el('button', 'hz-a'); box.next = el('button', 'hz-a'); box.go = el('button', 'hz-go');
    box.prev.innerHTML = arrow('M13.5 4.5L7 11l6.5 6.5'); box.next.innerHTML = arrow('M8.500 4.500L15 11l-6.500 6.500');
    box.prev.setAttribute('aria-label', 'Previous picture'); box.next.setAttribute('aria-label', 'Next picture');
    box.edit = el('button', 'hz-edit', 'Add her name or edit this card');
    [box.prev, box.go, box.next, box.edit].forEach(function (b) { b.type = 'button'; foot.appendChild(b); });
    box.appendChild(top); box.appendChild(box.body); box.appendChild(foot); document.body.appendChild(box);

    box.x.addEventListener('click', shut);
    box.prev.addEventListener('click', function () { show(at - 1); });
    box.next.addEventListener('click', function () { show(at + 1); });
    box.go.addEventListener('click', function () { var g = L[at].go; shut(); if (g) g(); });
    box.edit.addEventListener('click', function () { var g = L[at].edit; shut(); if (g) g(); });
    box.addEventListener('close', done);
    box.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft' && L.length > 1) show(at - 1);
      if (e.key === 'ArrowRight' && L.length > 1) show(at + 1);
      if (e.key === 'Escape' && !box.showModal) shut();
    });
    // Tap the picture to look closer at that spot, tap again to go back
    box.pic.addEventListener('click', function (e) {
      var r = box.pic.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width, fy = (e.clientY - r.top) / r.height;
      var b = box.body, big = box.classList.toggle('is-big');
      if (big) { b.scrollLeft = fx * box.pic.offsetWidth - b.clientWidth / 2; b.scrollTop = fy * box.pic.offsetHeight - b.clientHeight / 2; }
      else b.scrollTop = 0;
    });
    // Tap the dark space beside the picture to close
    box.body.addEventListener('click', function (e) { if (e.target === box.body || e.target === inn) shut(); });
    // Swipe left or right for the next picture (not while looking closer, or pinching)
    var sx = null, sy = 0;
    box.body.addEventListener('touchstart', function (e) { sx = e.touches.length === 1 && !box.classList.contains('is-big') ? e.touches[0].clientX : null; sy = e.touches[0].clientY; }, { passive: true });
    box.body.addEventListener('touchmove', function (e) { if (e.touches.length > 1) sx = null; }, { passive: true });
    box.body.addEventListener('touchend', function (e) {
      if (sx === null || L.length < 2 || (window.visualViewport && visualViewport.scale > 1.05)) return;
      var dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > 1.5 * Math.abs(dy)) show(at + (dx < 0 ? 1 : -1));
    }, { passive: true });
  }

  function show(i) {
    at = (i + L.length) % L.length;
    var p = L[at];
    box.classList.remove('is-big');
    box.classList.toggle('is-card', !!p.words);
    box.pic.src = p.src; box.pic.alt = p.alt || '';
    box.words.textContent = ''; box.words.hidden = !p.words;
    if (p.words) {
      box.words.appendChild(el('h2', '', p.title)); box.words.appendChild(el('p', '', p.words));
      if (p.sign) box.words.appendChild(el('p', 'hz-sign', p.sign));
    }
    box.n.textContent = 'Tap the picture to look closer';
    box.go.hidden = !p.go; box.go.textContent = p.goText || ''; box.edit.hidden = !p.edit;
    box.prev.hidden = box.next.hidden = L.length < 2;
    box.body.scrollTop = box.body.scrollLeft = 0;
  }
  function shut() { if (box.showModal) box.close(); else { box.removeAttribute('open'); done(); } }
  function done() {
    document.documentElement.style.overflow = oldOverflow;
    if (back && back.focus) back.focus({ preventScroll: true });
    back = null;
  }

  window.HA_ZOOM = function (list, start) {
    if (!list || !list.length) return;
    if (!box) build();
    if (box.hasAttribute('open')) return;
    L = list; back = document.activeElement;
    oldOverflow = document.documentElement.style.overflow; document.documentElement.style.overflow = 'hidden';
    if (box.showModal) box.showModal(); else box.setAttribute('open', '');
    show(start || 0);
    box.x.focus({ preventScroll: true });
    if (window.gtag) gtag('event', 'photo_enlarged', { picture: list[at].title || list[at].src.split('/').pop() });
  };
})();
