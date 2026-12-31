/* HerAlways order page: order.html?n=forever-love&f=gold&c=wife (c = the card they tapped, if any; s = the card their ad showed, only a suggestion; edit=1 opens that card ready to change)
   Saves the gift details to our Google Sheet, and only then opens PayPal for the address and payment.
   If saving fails, the customer is offered the Tally form for the same necklace and finish. */
(function () {
  // pay = the PayPal page (with the Soulmate photo); cards = PayPal pages that show the photo of that card. A price change must be made on all of them.
  var NECKLACES = {
    'forever-love': { id: 'forever_love', name: 'Forever Love Necklace', img: 'forever', page: 'forever-love-necklace.html', eta: '5–10', payFinish: '14k White Gold Finish',
      silver: { price: 89.95, pay: 'LV8F6DMKU4V6A', cards: { wife: 'VCBXSAGDNJCTU', girlfriend: 'D7WTMWN8KUC56', daughter: 'VAUUHYZ7R5PEG', mom: 'KYZPBBXUGGZZA', sister: 'TP7ARUTARXJRW', own: 'CSENUQE6MXDR2' }, tally: 'rjOVGl', hero: 'images/hero.webp' },
      gold: { price: 104.95, pay: '22P2CKWTS5BUG', cards: { wife: 'DE8VZWBJ5WJ8E', girlfriend: 'GKW2XA5GM53N6', daughter: 'HDZRFBCNM45X8', mom: 'YS5F3U8VGEGGN', sister: 'FV75Q8TJPXLS8', own: 'KFX9W7NGD2DSA' }, tally: 'jeBoW6', hero: 'images/gold/forever-love-gold.webp' } },
    'love-knot': { id: 'love_knot', name: 'Love Knot Necklace', img: 'love-knot', page: 'love-knot-necklace.html', eta: '5–10', payFinish: '14k White Gold Finish',
      silver: { price: 109.95, pay: '9ZXXPVQ5EGR4U', cards: { wife: '56EHV8REMJWKQ', girlfriend: '4HAPP76SYJZUG', daughter: 'MBS7END2VXHA4', mom: 'R97KL4Q5A8MVA', sister: 'D6ECF659D6D9N', own: '8F78UACBX2J8L' }, tally: '2EkVzA', hero: 'images/love_knot_necklace/love_knot_box.webp' },
      gold: { price: 124.95, pay: 'JKNELSUXHU2JA', cards: { wife: 'YMCVPT7DTK9JL', girlfriend: 'M9Y4NJUQX6982', daughter: '94VDV48BSUQQN', mom: 'D2QEYX9DUWUF6', sister: 'RGNKL5V9GEMKS', own: 'RCM69KDN7MM8A' }, tally: 'xVdDy9', hero: 'images/gold/love-knot-gold.webp' } },
    'infinity-love': { id: 'infinity_love', name: 'Infinity Love Necklace', img: 'infinity', page: 'infinity-love-necklace.html', eta: '5–10', payFinish: '14k White Gold Finish',
      silver: { price: 89.95, pay: 'HNANGMBNKGQBJ', cards: { wife: '7CXZDY87GNPZN', girlfriend: 'RENCQTF5NSUVG', daughter: '89TYULQNQWNTG', mom: 'AB5KFUNTVYBMC', sister: 'X76BPUMMD9WF4', own: 'RWCSD9BXVBRBY' }, tally: 'Ek1Aeq', hero: 'images/Infinity_love_necklace/Infinity_love_necklace_main.webp' },
      gold: { price: 104.95, pay: '9MNSJ8DYRBBCC', cards: { wife: 'RLMWBNPYPHKBA', girlfriend: 'JW8Y7JWUSAEFW', daughter: '3Y2RJ2LEVCZX6', mom: '59Q8RC63RMDYG', sister: '9WF3G352VQZHJ', own: 'EHY7XWVD589N6' }, tally: 'GerpDz', hero: 'images/gold/infinity-love-gold.webp' } },
    'interlocking-hearts': { id: 'interlocking_hearts', name: 'Interlocking Hearts Necklace', img: 'interlocking', page: 'interlocking-hearts-necklace.html', eta: '5–10',
      silver: { price: 89.95, pay: 'W7ZDEF4DL575L', cards: { wife: 'UWCDGTMYU8D4E', girlfriend: 'YZ6DDTSTE6ER4', daughter: 'S4C4JGS7CG34J', mom: '5YNLDUFSXNMJS', sister: 'H7FNX8695FB6Q', own: 'NZA9D9YX7K42A' }, tally: '9q1xP1', hero: 'images/interlocking_hearts/interlocking_hearts_box.webp' } },
    'custom-name': { id: 'custom_name', name: 'Custom Name Necklace', img: 'name', page: 'custom-name-necklace.html', eta: '6–12', payFinish: 'Polished Stainless Steel', hasName: true,
      silver: { price: 89.95, pay: 'SFUL3XMDE5JH2', cards: { wife: '5CDHAJJ7FT4DW', girlfriend: 'Y86LBG5TFY5XL', daughter: '87A9U3A8GAR96', mom: '4GFMSWJYU6XRN', sister: 'CFQ6LY39PSPGL', own: '2SD23SWT8T6D4' }, tally: '44kEvr', hero: 'images/custom_name_necklace/custom_name_necklace_box.webp' },
      gold: { price: 104.95, pay: '37B8TBHE4E9YU', cards: { wife: '3P38HK62BC4GU', girlfriend: '9QSVJBXCQQJ9E', daughter: 'EUDUMYPCUMGTC', mom: 'DNBFFLCWPCKHY', sister: '796MLCGUMZ2X6', own: '6L87KSE4Z58F8' }, tally: 'RWzoYP', hero: 'images/gold/custom-name-gold.webp' } }
  };
  var CARDS = { soulmate: 'To My Soulmate', wife: 'To My Wife', girlfriend: 'To My Girlfriend', daughter: 'To My Daughter', mom: 'To My Mom', sister: 'To My Sister', own: 'My own words' };
  var $ = function (i) { return document.getElementById(i); }, f = $('f');
  function read(store, k) { try { return JSON.parse(store.getItem(k) || 'null'); } catch (e) { return null; } }
  function write(store, k, v) { try { store.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function safe(fn) { try { return fn(); } catch (e) { return null; } }
  function go(url) { location.href = url; }
  // Changes the words on a button only when they differ. Safari (iPhone) ignores a press if the button's text is replaced during it,
  // and leaving the email box does exactly that: the first press of Continue did nothing.
  function say(el, words) { if (el.textContent !== words) el.textContent = words; }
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
  if (!window.HA_CARD || !$('bigimg')) { // an older saved copy of the page, or a file that didn't load: fetch it fresh once, then fall back to the old form
    if (q.get('r')) location.replace('https://tally.so/r/' + N[startFin].tally);
    else { q.set('r', '1'); location.replace(location.pathname + '?' + q.toString()); }
    return;
  }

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
    ['nk', 'bn', 'em', 'ph'].forEach(function (k) { if (d[k]) $(k).value = d[k]; });
  }
  var tapped = q.get('c');
  if (CARDS.hasOwnProperty(tapped) && (fresh || !val('card'))) f.querySelector('[name=card][value=' + tapped + ']').checked = true;
  var hint = q.get('s'); // the card shown in their ad: only a suggestion, used when no card is chosen yet
  if (CARDS.hasOwnProperty(hint) && !val('card')) f.querySelector('[name=card][value=' + hint + ']').checked = true;
  // They came for their daughter, mom or sister: show the family cards first
  if (/^(daughter|mom|sister)$/.test(tapped || hint || '') && $('fam')) $('partner').parentNode.insertBefore($('fam'), $('partner'));
  if (!orderId) orderId = newId();
  function saveDraft() {
    if (sess) write(sess, DRAFT, { id: orderId, t: tap, card: val('card'), fin: finish(), own: own, signs: signs, nk: $('nk').value, bn: $('bn').value, em: $('em').value, ph: $('ph').value });
  }

  // "My own words": the real card, starting from one of our messages, where every part can be changed.
  // own = { base: which message they started from, parts: the words now on the card }. message-card.js does the drawing.
  var KIND = N.hasName ? 'name' : 'sides', PARTS = HA_CARD.PARTS[KIND], SAMPLE = HA_CARD.SAMPLE[KIND];
  // Where the printed card sits in each photo without words, in % of the photo: left, top, width, height
  var SEAT = {'forever': [2.39, 2.59, 94.78, 95.25], 'forever-gold': [2.28, 2.61, 94.75, 95.0], 'love-knot': [2.44, 2.5, 94.62, 94.91], 'love-knot-gold': [1.84, 2.47, 96.57, 96.34], 'infinity': [1.98, 3.04, 94.77, 94.78], 'infinity-gold': [1.98, 3.04, 94.8, 94.81], 'interlocking': [1.85, 1.85, 95.38, 95.93], 'name': [2.87, 2.57, 94.14, 94.49], 'name-gold': [2.87, 2.95, 92.9, 93.51]};
  var own = d && d.own && SAMPLE[d.own.base] && d.own.parts ? d.own : null, part = PARTS[0], over = [], lettered = false, sameOk = false, notice = '', edited = {};
  // Who the card is from: one tap changes only the sign-off of a ready card. signs = { card: the sign-off they picked }
  var SIGNS = { soulmate: ['Love, your husband', 'Love, your boyfriend'], wife: ['Love, your husband', 'Love, your wife'], girlfriend: ['Love, your boyfriend', 'Love, your girlfriend'],
    daughter: ['Love, Dad', 'Love, Mom', 'Love, Mom & Dad'], mom: ['Love, your son', 'Love, your daughter'], sister: ['Love, your brother', 'Love, your sister'] };
  var signs = d && d.signs || {};
  function signed(c) { return SIGNS[c] && SIGNS[c].indexOf(signs[c]) >= 0 ? signs[c] : ''; } // '' = our usual sign-off
  function withSign(c) { var o = copy(SAMPLE[c]); if (signed(c)) o.sign = signed(c); return o; }
  function copy(o) { var c = {}; PARTS.forEach(function (x) { c[x.k] = String(o[x.k] == null ? '' : o[x.k]); }); return c; }
  if (own) own.parts = copy(own.parts);
  function isOurs(k) { return (k === 'sign' && Object.keys(SIGNS).some(function (c) { return SIGNS[c].indexOf(own.parts.sign) >= 0; })) || Object.keys(SAMPLE).some(function (c) { return SAMPLE[c][k] === own.parts[k]; }); }
  function untouched() { return PARTS.every(function (x) { return HA_CARD.tidy(own.parts[x.k]) === HA_CARD.tidy(SAMPLE[own.base][x.k]); }); }
  function startFrom(c) { // changes only the parts they haven't written themselves
    var from = withSign(c);
    if (!own) own = { base: c, parts: from };
    else { PARTS.forEach(function (x) { if (isOurs(x.k)) own.parts[x.k] = from[x.k]; }); own.base = c; }
  }
  function problem(x) { // why this part can't be printed, or ''
    var odd = HA_CARD.strange(own.parts[x.k]);
    if (odd) return 'We can’t print emojis or special symbols. Please remove: ' + odd;
    if (over.indexOf(x.k) >= 0) return 'This is too long to fit here. Please shorten it a little.';
    return '';
  }
  var zones = {}, tabs = {};
  PARTS.forEach(function (x) {
    var z = document.createElement('button'), t = document.createElement('button');
    z.type = t.type = 'button'; z.className = 'z'; z.setAttribute('aria-label', 'Change the words: ' + x.name); t.textContent = x.tab;
    z.addEventListener('click', function () { pick(x, true); }); t.addEventListener('click', function () { pick(x, true); });
    $('bigz').appendChild(z); $('tabs').appendChild(t); zones[x.k] = z; tabs[x.k] = t;
  });
  function seat(g) { // puts the tap areas over the words in this photo
    var s = SEAT[N.img + (g === 'gold' ? '-gold' : '')];
    PARTS.forEach(function (x) {
      var b = x.box, z = zones[x.k].style;
      z.left = s[0] + b[0] * s[2] / 1000 + '%'; z.top = s[1] + b[1] * s[3] / 1000 + '%'; z.width = b[2] * s[2] / 1000 + '%'; z.height = b[3] * s[3] / 1000 + '%';
    });
    return s;
  }
  function pick(x, typing) {
    part = x; notice = '';
    var w = $('w'), v = own.parts[x.k];
    w.maxLength = x.max; w.rows = x.one ? 1 : 4; w.style.minHeight = x.one ? '54px' : ''; w.value = v; $('wl').textContent = x.name;
    show();
    if (!typing) return;
    w.focus();
    // Our title is ready to be typed over: "To My " stays and the name is selected
    var m = x.k === 'title' && isOurs('title') && v.match(/^To My /);
    safe(function () { w.setSelectionRange(m ? m[0].length : v.length, v.length); });
  }
  function show() { // the messages and highlights around the card
    var bad = problem(part) || notice, left = part.max - $('w').value.length;
    PARTS.forEach(function (x) {
      var on = x === part, no = !!problem(x), blank = !HA_CARD.tidy(own.parts[x.k]);
      [zones[x.k], tabs[x.k]].forEach(function (b) { b.setAttribute('aria-pressed', on); b.classList.toggle('no', no); });
      say(zones[x.k], blank ? 'Tap to write' : '');
    });
    $('e2').textContent = bad; $('w').classList.toggle('bad', !!bad);
    if (bad) $('w').setAttribute('aria-invalid', 'true'); else $('w').removeAttribute('aria-invalid');
    $('cnt').textContent = left <= 25 ? left + ' characters left. ' : '';
    say($('wipe'), $('w').value ? 'Clear' : 'Use our words');
    document.querySelectorAll('#from button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === own.base); });
  }
  function print(cv, box, g, parts) { // draws the words on a photo without words, in the exact place they are printed; returns the parts that don't fit
    var px = Math.min(1400, Math.round(box.clientWidth * Math.min(3, window.devicePixelRatio || 1))), s = SEAT[N.img + (finish() === 'gold' ? '-gold' : '')];
    if (!px) return null;
    if (cv.width !== px) cv.width = cv.height = px;
    g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, px, px);
    g.setTransform(px * s[2] / 1e5, 0, 0, px * s[3] / 1e5, px * s[0] / 100, px * s[1] / 100);
    return HA_CARD.draw(g, KIND, parts);
  }
  function blank() { return 'images/cards/blank-' + N.img + (finish() === 'gold' ? '-gold' : '') + '.webp'; }
  var turn = 0, turn2 = 0, chips = '';
  function drawSigns(c) { // the "Who is it from?" buttons, and the card with their choice on it
    var box = $('signs');
    if (!box) return; // an older saved copy of the page
    box.hidden = !SIGNS[c]; $('signpic').hidden = true;
    if (!SIGNS[c]) return;
    if (chips !== c) {
      chips = c; $('signgo').textContent = '';
      [''].concat(SIGNS[c], 'own').forEach(function (v) {
        var b = document.createElement('button'); b.type = 'button'; b.dataset.v = v;
        b.textContent = v === 'own' ? 'Write my own' : (v || SAMPLE[c].sign);
        b.addEventListener('click', function () {
          if (v === 'own') { // the card editor, with the sign-off ready to type
            var me = $('bn').value.trim().split(' ')[0]; signs[c] = ''; editCard(c, true);
            own.parts.sign = 'Love, ' + me; pick(PARTS[PARTS.length - 1], true); paint(); saveDraft(); return;
          }
          signs[c] = v; track('choose_signoff', { card: c, sign: v || 'usual' }); draw(); saveDraft();
        });
        $('signgo').appendChild(b);
      });
    }
    [].forEach.call($('signgo').children, function (b) { b.setAttribute('aria-pressed', b.dataset.v === signed(c)); });
    $('signpic').hidden = !signed(c);
    var to = mq.matches ? $('signs') : home; // on a computer it takes the place of the large photo
    if ($('signpic').parentNode !== to) to.appendChild($('signpic'));
    if (!mq.matches && signed(c)) $('hero').hidden = true;
    if (!signed(c)) return;
    set($('signimg'), blank()); $('signimg').alt = N.name + ' on the ' + CARDS[c] + ' card, signed ' + signed(c);
    var mine = ++turn2, parts = withSign(c), ink = function () { if (mine === turn2 && !$('signpic').hidden) print($('signcv'), $('signpic'), $('signcv').getContext('2d'), parts); };
    if (lettered) ink();
    HA_CARD.fonts(parts).then(function (ok) { lettered = lettered || ok; ink(); });
  }
  function paint() { // draws their words on the photo, exactly where they will be printed
    var mine = ++turn, cv = $('bigcv'), g = cv.getContext('2d');
    function now(ok) {
      if (mine !== turn || $('big').hidden) return;
      seat(finish());
      var out = print(cv, $('big'), g, own.parts);
      if (!out) return;
      over = out;
      if (!ok) over = []; // the card's lettering didn't load, so we can't judge the length: never block an order for that
      show();
    }
    if (lettered) now(true);
    HA_CARD.fonts(own.parts).then(function (ok) { lettered = ok; now(ok); });
  }
  document.querySelectorAll('#from button').forEach(function (b) {
    b.addEventListener('click', function () { startFrom(b.dataset.k); sameOk = false; pick(part); draw(); saveDraft(); });
  });
  $('wipe').addEventListener('click', function () {
    $('w').value = $('w').value ? '' : SAMPLE[own.base][part.k]; $('w').dispatchEvent(new Event('input', { bubbles: true })); $('w').focus();
  });
  $('w').addEventListener('keydown', function (e) { if (e.key === 'Enter' && part.one) e.preventDefault(); });
  $('w').addEventListener('input', function () {
    if (part.one && /[\r\n]/.test(this.value)) this.value = this.value.replace(/[\r\n]+/g, ' ');
    own.parts[part.k] = this.value; sameOk = false; notice = '';
    if (!edited[part.k]) { edited[part.k] = 1; track('edit_card_words', { part: part.k, necklace: N.id }); }
  });

  var mq = matchMedia('(max-width:859px)'), home = $('big').parentNode, lastCard = '';
  function place() { var to = mq.matches ? $('mini') : home; if ($('big').parentNode !== to) to.appendChild($('big')); }
  function img(c, g) { return 'images/cards/' + N.img + '-' + c + (g === 'gold' ? '-gold' : '') + '.webp'; }
  function set(el, src) { if (el.getAttribute('src') !== src) el.src = src; }
  function draw() {
    place();
    var c = val('card'), g = finish(), mine = c === 'own', p = money(N[g].price);
    document.querySelectorAll('.c img').forEach(function (m) { set(m, img(m.dataset.k, g)); });
    $('words').hidden = !mine; $('big').hidden = !mine; $('hero').hidden = mine;
    set($('hero'), !c || mine ? N[g].hero : img(c, g));
    $('hero').alt = N.name + (c && !mine ? ' on the ' + CARDS[c] + ' card' : ' in its gift box');
    if (c && !mine) lastCard = c;
    $('tweak').hidden = !c || mine;
    if ($('picked')) { $('picked').hidden = !c || mine; $('pickname').textContent = c && !mine ? CARDS[c] + ' card chosen' : ''; } // missing on an older saved copy of the page
    drawSigns(c);
    if (mine) {
      if (!own) { startFrom(lastCard || 'soulmate'); pick(part); } // the card they were looking at, ready to change
      set($('bigimg'), blank());
      $('bigimg').alt = N.name + ' on the card with your words';
      paint();
    }
    $('s1').textContent = N.name.replace(' Necklace', '') + (N.hasName && $('nk').value.trim() ? ' “' + $('nk').value.trim() + '”' : '') + (N.gold ? (g === 'gold' ? ', 18k gold finish' : ', silver tone') : '');
    $('s2').textContent = c ? CARDS[c] + (signed(c) ? ', signed “' + signed(c).replace(/ /g, ' ') + '”' : '') : 'Not chosen yet';
    $('s3').textContent = p;
    if (!busy) say($('go'), 'Continue · ' + p);
    $('phint').hidden = true; // PayPal no longer asks for the finish
    $('backup').href = 'https://tally.so/r/' + N[g].tally;
  }

  // The words on each card, for the enlarged view (from message-card.js). Same text as "Read the full words on each card" on the product pages.
  var WORDS = {};
  Object.keys(SAMPLE).forEach(function (c) {
    WORDS[c] = [PARTS.filter(function (x) { return !x.one; }).map(function (x) { return SAMPLE[c][x.k]; }).join(' '), SAMPLE[c].sign];
  });
  // Tapping a card's picture chooses it and shows it large enough to read. Tapping its name only chooses it.
  function openCard(k) {
    if (!window.HA_ZOOM) return;
    var ks = Object.keys(WORDS), g = finish();
    HA_ZOOM(ks.map(function (c) {
      return { src: img(c, g), alt: N.name + ' on the ' + CARDS[c] + ' card', title: CARDS[c], words: WORDS[c][0], sign: WORDS[c][1], goText: c === val('card') ? 'Continue with this card' : 'Use this card', go: function () { choose(c); onward(); }, edit: function () { editCard(c); } };
    }), ks.indexOf(k));
  }
  // After the enlarged card closes, move down to the "card chosen" line and the next step. Before this, nothing on the page changed and people tapped the card again and again.
  function onward() {
    setTimeout(function () { ($('picked') || $('tweak')).scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); }, 80); // the pop-up has to finish closing first
  }
  function choose(k) {
    var r = f.querySelector('[name=card][value=' + k + ']');
    if (!r.checked) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
  }
  function editCard(c, stay) { // a ready card, opened as "My own words" with its words filled in
    startFrom(c); sameOk = false; if (!stay) pick(PARTS[0]);
    track('edit_ready_card', { card: c, necklace: N.id });
    if (val('card') === 'own') { draw(); saveDraft(); } else choose('own');
    toEditor();
  }
  function toEditor() { $('words').scrollIntoView({ block: 'start' }); }
  $('tweakgo').addEventListener('click', function () { editCard(val('card')); });
  // On a phone the card editor opens below the screen, so tapping "My own words" looked as if nothing happened: go to it
  f.querySelector('[name=card][value=own]').addEventListener('click', function () { if (mq.matches) setTimeout(function () { if (!$('words').hidden) toEditor(); }, 80); });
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
  [['w', null], ['nk', 'e0'], ['bn', 'e4'], ['em', 'e3'], ['ph', null]].forEach(function (p) {
    $(p[0]).addEventListener('input', function () { if (p[1]) clear(p[0], p[1]); draw(); saveDraft(); });
  });

  f.addEventListener('submit', function (e) {
    e.preventDefault();
    if (busy) return;
    var first = null, c = val('card'), g = finish();
    function bad(inp, err, msg) { $(err).textContent = msg; if (err === 'e2') notice = msg; if (inp) { $(inp).classList.add('bad'); $(inp).setAttribute('aria-invalid', 'true'); } first = first || (inp ? $(inp) : $('cardset')); }
    if (N.hasName && !$('nk').value.trim()) bad('nk', 'e0', 'Please enter the name for her necklace.');
    if (!c) bad(null, 'e1', 'Please choose a card.');
    var words = '';
    if (c === 'own') {
      var wrong = PARTS.filter(problem)[0], body = PARTS.filter(function (x) { return !x.one; });
      if (wrong) { pick(wrong); bad('w', 'e2', problem(wrong)); }
      else if (!body.some(function (x) { return HA_CARD.tidy(own.parts[x.k]); })) { pick(body[0]); bad('w', 'e2', 'Please write your message, or choose a ready card.'); }
      else if (untouched()) {
        if (!sameOk) { bad('w', 'e2', 'You haven’t changed any words yet. Change them above, or press Continue again to keep the ' + CARDS[own.base] + ' card as it is.'); sameOk = true; }
        else c = own.base; // they want our words: that is simply the ready card
      } else words = HA_CARD.toText(KIND, own.parts);
    }
    // A ready card with another sign-off is printed for them alone, so it is saved with its words like "My own words". PayPal still shows that card's photo.
    var saveAs = c;
    if (signed(c)) { saveAs = 'own'; words = HA_CARD.toText(KIND, withSign(c)); }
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
    var data = { kind: 'order', order: orderId, necklace: key, finish: g, card: saveAs, words: words, engrave: N.hasName ? $('nk').value.trim() : '',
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
      setTimeout(function () { go('https://www.paypal.com/ncp/payment/' + ((N[g].cards && N[g].cards[c]) || N[g].pay)); }, window.fbq ? 300 : 0); // a moment for the signal to leave
    }).catch(function () {
      busy = false; $('go').disabled = false; draw();
      $('oops').hidden = false; $('oops').scrollIntoView({ block: 'center' });
      track('order_save_failed', { necklace: N.id });
    });
  });
  addEventListener('resize', function () { place(); if (!$('big').hidden) paint(); drawSigns(val('card')); });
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
  if (own) pick(part);
  if (q.get('edit') && SAMPLE[tapped] && fresh) { editCard(tapped); addEventListener('load', toEditor); } // from "Edit this card" on a product page
  draw();
})();
