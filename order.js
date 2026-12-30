/* HerAlways order page: order.html?n=forever-love&f=gold&c=wife (c = the card they tapped, if any)
   Saves the gift details to our Google Sheet, and only then opens PayPal for the address and payment.
   If saving fails, the customer is offered the Tally form for the same necklace and finish. */
(function () {
  var NECKLACES = {
    'forever-love': { id: 'forever_love', name: 'Forever Love Necklace', img: 'forever', page: 'forever-love-necklace.html', eta: '5–10', payFinish: '14k White Gold Finish',
      silver: { price: 89.95, pay: 'LV8F6DMKU4V6A', tally: 'rjOVGl', hero: 'images/hero.webp' },
      gold: { price: 104.95, pay: '22P2CKWTS5BUG', tally: 'jeBoW6', hero: 'images/gold/forever-love-gold.webp' } },
    'love-knot': { id: 'love_knot', name: 'Love Knot Necklace', img: 'love-knot', page: 'love-knot-necklace.html', eta: '5–10', payFinish: '14k White Gold Finish',
      silver: { price: 109.95, pay: '9ZXXPVQ5EGR4U', tally: '2EkVzA', hero: 'images/love_knot_necklace/love_knot_box.webp' },
      gold: { price: 124.95, pay: 'JKNELSUXHU2JA', tally: 'xVdDy9', hero: 'images/gold/love-knot-gold.webp' } },
    'infinity-love': { id: 'infinity_love', name: 'Infinity Love Necklace', img: 'infinity', page: 'infinity-love-necklace.html', eta: '5–10', payFinish: '14k White Gold Finish',
      silver: { price: 69.95, pay: 'HNANGMBNKGQBJ', tally: 'Ek1Aeq', hero: 'images/Infinity_love_necklace/Infinity_love_necklace_main.webp' },
      gold: { price: 84.95, pay: '9MNSJ8DYRBBCC', tally: 'GerpDz', hero: 'images/gold/infinity-love-gold.webp' } },
    'interlocking-hearts': { id: 'interlocking_hearts', name: 'Interlocking Hearts Necklace', img: 'interlocking', page: 'interlocking-hearts-necklace.html', eta: '5–10',
      silver: { price: 79.95, pay: 'W7ZDEF4DL575L', tally: '9q1xP1', hero: 'images/interlocking_hearts/interlocking_hearts_box.webp' } },
    'custom-name': { id: 'custom_name', name: 'Custom Name Necklace', img: 'name', page: 'custom-name-necklace.html', eta: '6–12', payFinish: 'Polished Stainless Steel', hasName: true,
      silver: { price: 79.95, pay: 'SFUL3XMDE5JH2', tally: '44kEvr', hero: 'images/custom_name_necklace/custom_name_necklace_box.webp' },
      gold: { price: 94.95, pay: '37B8TBHE4E9YU', tally: 'RWzoYP', hero: 'images/gold/custom-name-gold.webp' } }
  };
  var CARDS = { soulmate: 'To My Soulmate', wife: 'To My Wife', girlfriend: 'To My Girlfriend', own: 'My own words' };
  var $ = function (i) { return document.getElementById(i); }, f = $('f');
  function read(store, k) { try { return JSON.parse(store.getItem(k) || 'null'); } catch (e) { return null; } }
  function write(store, k, v) { try { store.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function safe(fn) { try { return fn(); } catch (e) { return null; } }
  function go(url) { location.href = url; }
  function money(n) { return '$' + n.toFixed(2); }
  function track(name, p) { if (window.gtag) gtag('event', name, p || {}); }

  var q = new URLSearchParams(location.search), local = safe(function () { return localStorage; }), sess = safe(function () { return sessionStorage; });
  var last = local && read(local, 'ha_item'); // saved by the "Create Your Gift" button on the product page
  if (last && Date.now() - last.t > 864e5) last = null;
  var key = q.get('n');
  if (!NECKLACES[key]) { // no necklace in the address: use the last one they tapped, else the best seller
    key = 'forever-love';
    if (last) Object.keys(NECKLACES).forEach(function (k) { if (NECKLACES[k].id === last.id) key = k; });
  }
  var N = NECKLACES[key];
  var startFin = q.get('f') || (last && last.id === N.id && last.finish) || 'silver';
  if (!N[startFin]) startFin = 'silver';

  var URL_ = window.HA_ORDER_URL || '';
  if (!URL_) { location.replace('https://tally.so/r/' + N[startFin].tally); return; } // not set up yet: use the old form

  function newId() {
    var a = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789', r = new Uint8Array(8), s = '';
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(r); else for (var i = 0; i < 8; i++) r[i] = Math.random() * 256;
    for (var j = 0; j < 8; j++) s += a[r[j] % a.length];
    return 'HA-' + s;
  }
  var DRAFT = 'ha_draft_' + key, orderId = '', busy = false;
  function val(n) { var x = f.querySelector('[name=' + n + ']:checked'); return x ? x.value : ''; }
  function finish() { var g = val('fin'); return N[g] ? g : 'silver'; }

  // Page set-up for this necklace
  document.title = 'Finish Her Gift: ' + N.name + ' | HerAlways';
  $('sub').textContent = N.name + ', on the card you choose.';
  $('back').href = N.page;
  $('ownname').hidden = !N.hasName;
  $('finset').hidden = !N.gold;
  $('ps').textContent = money(N.silver.price);
  if (N.gold) $('pg').textContent = money(N.gold.price);
  $('eta').textContent = 'Arrives in ' + N.eta + ' business days in the US, 6–15 elsewhere';
  f.querySelector('[name=fin][value=' + startFin + ']').checked = true;

  // Bring back what they already typed (they came back from PayPal, or refreshed)
  var d = sess && read(sess, DRAFT);
  // Did they just tap a button on a product page? Then that tap wins over what we saved earlier.
  var tap = last && last.id === N.id ? last.t : 0;
  var fresh = tap ? tap !== (d && d.t) : !!(q.get('f') || q.get('c'));
  if (d) {
    orderId = d.id || '';
    if (d.card && CARDS[d.card]) f.querySelector('[name=card][value=' + d.card + ']').checked = true;
    if (!fresh && N[d.fin]) f.querySelector('[name=fin][value=' + d.fin + ']').checked = true;
    ['w', 'nk', 'bn', 'em', 'ph'].forEach(function (k) { if (d[k]) $(k).value = d[k]; });
  }
  var tapped = q.get('c');
  if (CARDS.hasOwnProperty(tapped) && (fresh || !val('card'))) f.querySelector('[name=card][value=' + tapped + ']').checked = true;
  if (!orderId) orderId = newId();
  function saveDraft() {
    if (sess) write(sess, DRAFT, { id: orderId, t: tap, card: val('card'), fin: finish(), w: $('w').value, nk: $('nk').value, bn: $('bn').value, em: $('em').value, ph: $('ph').value });
  }

  var mq = matchMedia('(max-width:859px)'), home = $('big').parentNode;
  function place() { var to = mq.matches ? $('mini') : home; if ($('big').parentNode !== to) to.appendChild($('big')); }
  function fit() { // shrink the words until they fit the card
    var p = $('bigt'), s = 6; p.style.fontSize = s + 'cqw';
    while (s > 2.4 && p.parentNode.scrollHeight > p.parentNode.clientHeight + 1) { s -= .2; p.style.fontSize = s + 'cqw'; }
  }
  function img(c, g) { return 'images/cards/' + N.img + '-' + c + (g === 'gold' ? '-gold' : '') + '.webp'; }
  function set(el, src) { if (el.getAttribute('src') !== src) el.src = src; }
  function draw() {
    place();
    var c = val('card'), g = finish(), own = c === 'own', p = money(N[g].price), t = $('w').value.trim();
    document.querySelectorAll('.c img').forEach(function (m) { set(m, img(m.dataset.k, g)); });
    $('words').hidden = !own; $('big').hidden = !own; $('hero').hidden = own;
    set($('hero'), !c || own ? N[g].hero : img(c, g));
    $('hero').alt = N.name + (c && !own ? ' on the ' + CARDS[c] + ' card' : ' in its gift box');
    $('bigt').textContent = t || 'Your words will appear here as you type.';
    if (own) fit();
    var left = 600 - $('w').value.length;
    $('cnt').textContent = left < 120 ? left + ' characters left. ' : '';
    $('s1').textContent = N.name.replace(' Necklace', '') + (N.hasName && $('nk').value.trim() ? ' “' + $('nk').value.trim() + '”' : '') + (N.gold ? (g === 'gold' ? ', 18k gold finish' : ', silver tone') : '');
    $('s2').textContent = c ? CARDS[c] : 'Not chosen yet';
    $('s3').textContent = p;
    if (!busy) $('go').textContent = 'Continue · ' + p;
    $('phint').hidden = true; // PayPal no longer asks for the finish
    $('backup').href = 'https://tally.so/r/' + N[g].tally;
  }

  // The words on each card, for the enlarged view. Same text as "Read the full words on each card" on the product pages.
  var LOVE = 'I love you, always', YOURS = 'Yours, always';
  var WORDS = N.hasName ? {
    soulmate: ['Of all the names in the world, yours is the one my heart says first. Wear it close, and whenever we’re apart, remember how deeply you are loved.', LOVE],
    wife: ['I married the best person I know, and I would choose you all over again. Wear it close, and whenever you do, remember how deeply you are loved.', YOURS],
    girlfriend: ['Somewhere along the way, you became my favorite person. Wear it close, and wherever you go, remember that you are loved.', LOVE]
  } : {
    soulmate: ['I don’t always find the right words, so I’m putting them here, where you can keep them. You are the first person I want to tell everything to. You’ve seen me at my worst and loved me anyway. Out of everyone in this world, my heart chose you, and it would choose you again and again. Wear this close to your heart, so whenever we’re apart, you’ll remember how loved you are.', LOVE],
    wife: ['I promised you forever, and I mean it more every year. Thank you for the life we’ve built, and every hard day you made easier. You are my best friend, my safe place, the best decision I ever made. If I lived it all again, I’d still choose you. Whenever you wear this, remember that you are loved more than words could ever say.', YOURS],
    girlfriend: ['Somewhere along the way, you became my favorite person. Your laugh, your kindness, the way you look at me: it all feels like home. I don’t say it enough, so I’m writing it down where you can keep it. I’m so grateful you’re mine, and I can’t wait for all that’s ahead. Wear this close to your heart and remember: wherever you go, you are loved.', LOVE]
  };
  // Tapping a card's picture chooses it and shows it large enough to read. Tapping its name only chooses it.
  function openCard(k) {
    if (!window.HA_ZOOM) return;
    var ks = Object.keys(WORDS), g = finish();
    HA_ZOOM(ks.map(function (c) {
      return { src: img(c, g), alt: N.name + ' on the ' + CARDS[c] + ' card', title: CARDS[c], words: WORDS[c][0], sign: WORDS[c][1], goText: 'Use this card', go: function () { choose(c); } };
    }), ks.indexOf(k));
  }
  function choose(k) {
    var r = f.querySelector('[name=card][value=' + k + ']');
    if (!r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  document.querySelectorAll('.c img').forEach(function (m) {
    var lab = m.parentNode, k = m.dataset.k, wrap = document.createElement('div'), b = document.createElement('button');
    wrap.className = 'cw'; lab.parentNode.insertBefore(wrap, lab); wrap.appendChild(lab);
    b.type = 'button'; b.className = 'mag'; b.setAttribute('aria-label', 'Read the ' + CARDS[k] + ' card');
    b.innerHTML = '<svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.500 10.500L14 14"/></svg><span>Tap to read</span>';
    wrap.appendChild(b);
    var seat = function () { b.style.bottom = (wrap.clientHeight - m.offsetTop - m.offsetHeight + 8) + 'px'; }; // sits on the picture's lower edge
    seat(); addEventListener('resize', seat); addEventListener('load', seat);
    b.addEventListener('click', function () { choose(k); openCard(k); });
    lab.querySelector('input').addEventListener('click', function (e) { if (e.detail && e.clientY < m.getBoundingClientRect().bottom) openCard(k); });
  });
  $('hero').addEventListener('click', function () { var c = val('card'); if (WORDS[c]) openCard(c); else if (window.HA_ZOOM) HA_ZOOM([{ src: this.getAttribute('src'), alt: this.alt }], 0); });

  function send(data, tries) { // resolves only when the sheet says the order is saved
    var ctl = window.AbortController ? new AbortController() : null;
    var timer = setTimeout(function () { if (ctl) ctl.abort(); }, 20000);
    return fetch(URL_, { method: 'POST', body: new URLSearchParams(data), signal: ctl ? ctl.signal : undefined })
      .then(function (r) { return r.json(); })
      .then(function (r) {
        clearTimeout(timer);
        if (r && r.ok) return r;
        if (r && r.error === 'locked') { orderId = newId(); saveDraft(); data.order = orderId; } // that order is already paid: this is a new one
        throw new Error(r && r.error || 'not saved');
      })
      .catch(function (e) {
        clearTimeout(timer);
        if (tries > 1) return new Promise(function (ok) { setTimeout(ok, 800); }).then(function () { return send(data, tries - 1); });
        throw e;
      });
  }

  var warmed = false;
  function warm() { if (!warmed) { warmed = true; fetch(URL_).catch(function () {}); } } // wakes the script up so saving is quick
  function clear(inp, err) { $(err).textContent = ''; $(inp).classList.remove('bad'); $(inp).removeAttribute('aria-invalid'); }
  f.addEventListener('change', function (e) { warm(); if (val('card')) $('e1').textContent = ''; if (e.target.name === 'card') track('choose_card', { card: val('card'), necklace: N.id }); draw(); saveDraft(); });
  [['w', 'e2'], ['nk', 'e0'], ['bn', 'e4'], ['em', 'e3'], ['ph', null]].forEach(function (p) {
    $(p[0]).addEventListener('input', function () { if (p[1]) clear(p[0], p[1]); draw(); saveDraft(); });
  });

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var first = null, c = val('card'), g = finish();
    function bad(inp, err, msg) { $(err).textContent = msg; if (inp) { $(inp).classList.add('bad'); $(inp).setAttribute('aria-invalid', 'true'); } first = first || (inp ? $(inp) : $('cardset')); }
    if (N.hasName && !$('nk').value.trim()) bad('nk', 'e0', 'Please enter the name for her necklace.');
    if (!c) bad(null, 'e1', 'Please choose a card.');
    if (c === 'own' && !$('w').value.trim()) bad('w', 'e2', 'Please write your message, or choose a ready card.');
    if (!$('bn').value.trim()) bad('bn', 'e4', 'Please enter your name.');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test($('em').value.trim())) bad('em', 'e3', 'Please enter an email like you@example.com.');
    if (first) {
      first.scrollIntoView({ block: 'center' });
      (first === $('cardset') ? f.querySelector('[name=card]') : first).focus({ preventScroll: true });
      return;
    }
    busy = true; $('oops').hidden = true;
    $('go').disabled = true; $('go').textContent = 'Saving your gift…';
    saveDraft();
    var data = { kind: 'order', order: orderId, necklace: key, finish: g, card: c, words: c === 'own' ? $('w').value.trim() : '', engrave: N.hasName ? $('nk').value.trim() : '',
      name: $('bn').value.trim(), email: $('em').value.trim(), phone: $('ph').value.trim(), website: $('website').value };
    send(data, 2).then(function () {
      // The thank-you page reads this to report the right necklace and price, and to match the payment to the order
      tap = Date.now();
      if (local) write(local, 'ha_item', { id: N.id, name: N.name, price: N[g].price, finish: g, order: orderId, key: key, t: tap });
      saveDraft(); // so coming back from PayPal keeps their choices
      track('order_saved', { necklace: N.id, finish: g, card: c });
      if (sess) write(sess, 'ha_paypal', { t: Date.now(), order: orderId }); // see cameBack()
      // Tells Meta that Continue worked, for counting only (the ads still aim at InitiateCheckout). No customer details are sent.
      safe(function () { if (window.fbq) fbq('trackCustom', 'ContinueToPayPal', { content_ids: [N.id], content_type: 'product', value: N[g].price, currency: 'USD' }, { eventID: orderId }); });
      setTimeout(function () { go('https://www.paypal.com/ncp/payment/' + N[g].pay); }, window.fbq ? 300 : 0); // a moment for the signal to leave
    }).catch(function () {
      busy = false; $('go').disabled = false; draw();
      $('oops').hidden = false; $('oops').scrollIntoView({ block: 'center' });
      track('order_save_failed', { necklace: N.id });
    });
  });
  addEventListener('resize', function () { place(); if (!$('big').hidden) fit(); });
  // We can't see PayPal's page, so count the people who come back from it without paying, and how long they were away.
  // The thank-you page clears ha_item after a payment, so a buyer who paid is never counted here.
  function cameBack() {
    var left = sess && read(sess, 'ha_paypal'), item = local && read(local, 'ha_item');
    if (!left) return;
    safe(function () { sess.removeItem('ha_paypal'); });
    if (!item || item.order !== left.order) return;
    var secs = Math.round((Date.now() - left.t) / 1000);
    var name = 'paypal_back_' + (secs < 15 ? 'under_15s' : secs < 60 ? 'under_1m' : secs < 300 ? 'under_5m' : 'over_5m');
    track(name, { necklace: N.id, seconds: secs });
    safe(function () { if (window.clarity) clarity('event', name); });
  }
  addEventListener('pageshow', function (e) {
    if (e.persisted) { busy = false; $('go').disabled = false; draw(); } // back button from PayPal
    cameBack();
  });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (!$('big').hidden) fit(); });
  draw();
})();
