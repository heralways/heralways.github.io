/* Shared script for the product pages.
   - Delivery estimate as real dates. Most designs: 5-10 US business days.
     Custom Name takes longer: set <body data-eta-min="6" data-eta-max="12" data-make="3–5">.
   - Christmas cutoff line (US standard: ShineOn production cutoff Dec 17, we order manually, so Dec 15).
   - Valentine's Day cutoff line, worked out from the slowest delivery time (see below).
   - Photo gallery that can be swiped (photos and the video), and photos that match the card in the visitor's ad,
     and a sticky "Create Your Gift" bar on phones whenever the main button is off screen. */
(function () {
  var body = document.body;
  var MIN = parseInt(body.getAttribute('data-eta-min') || '5', 10);
  var MAX = parseInt(body.getAttribute('data-eta-max') || '10', 10);
  var MAKE = body.getAttribute('data-make') || '2–3'; // making time in business days, shown so the wait makes sense

  function addBusinessDays(d, n) {
    var x = new Date(d);
    while (n > 0) {
      x.setDate(x.getDate() + 1);
      var w = x.getDay(), md = x.getMonth() * 100 + x.getDate();
      if (w !== 0 && w !== 6 && md !== 1125 && md !== 1) n--; // skip weekends, Christmas Day, New Year's Day
    }
    return x;
  }
  function fmt(d) { return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); }
  function short(d) { return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }); }

  var now = new Date();
  var y = now.getFullYear();
  var xday = parseInt(body.getAttribute('data-xmas-day') || '15', 10); // Custom Name is made more slowly, so its page sets 14
  var cutoff = new Date(y, 11, xday, 23, 59);
  var start = new Date(y, 10, 15);
  var from = addBusinessDays(now, MIN), to = addBusinessDays(now, MAX);
  var etaText = '🚚 Made for her in ' + MAKE + ' business days, then shipped free with tracking · Arrives about ' + short(from) + ' – ' + short(to) + ' (US)';
  // Our range is the slow case. Before the supplier's holiday cutoff most orders still make it, so say so
  // rather than show a range that seems to contradict the Christmas line.
  if (now <= cutoff && to >= new Date(y, 11, 25)) {
    etaText = '🚚 Free shipping · Order today, most US orders arrive by ' + fmt(new Date(y, 11, 24)) + ' (latest ' + fmt(to) + ')';
  }
  document.querySelectorAll('[data-eta]').forEach(function (el) { el.textContent = etaText; });
  if (now >= start && now <= cutoff) {
    var day = cutoff.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    var bar = document.getElementById('hp-bar');
    if (bar) { bar.textContent = '🎄 Order by ' + day + ' for US delivery before Christmas'; bar.classList.add('hp-bar-holiday'); }
    var x = document.getElementById('pp-xmas');
    if (x) { x.textContent = '🎄 Want it before Christmas? Order by ' + day + ' (US).'; x.hidden = false; }
  } else if (now > cutoff && now < new Date(y, 11, 26)) {
    // After the cutoff: say plainly it won't arrive by the 25th, and give the late shopper a way to still give it on the day.
    var bar2 = document.getElementById('hp-bar');
    if (bar2) { bar2.textContent = '❤ Too late for the 25th? Order now and tell her on Christmas morning that her gift is on its way'; bar2.classList.add('hp-bar-holiday'); }
    var x2 = document.getElementById('pp-xmas');
    if (x2) { x2.textContent = '🎄 Orders now arrive after Christmas. Tell her on the day that it’s on its way: the card and necklace follow.'; x2.hidden = false; }
  }

  /* Valentine's Day: shown from Jan 2 to Feb 14. The cut-off is the last day whose slowest delivery
     (the page's MAX business days, plus 1 day for us to place the order by hand) still arrives by the
     last weekday before Feb 14. Worked out each year, so nothing needs changing. */
  var vdeliver = new Date(y, 1, 14);
  do { vdeliver.setDate(vdeliver.getDate() - 1); } while (vdeliver.getDay() === 0 || vdeliver.getDay() === 6);
  var vcut = new Date(vdeliver);
  while (addBusinessDays(vcut, MAX + 1) > vdeliver) vcut.setDate(vcut.getDate() - 1);
  vcut.setHours(23, 59);
  var vbar = document.getElementById('hp-bar'), vx = document.getElementById('pp-xmas');
  if (now >= new Date(y, 0, 2) && now <= vcut) {
    var vday = vcut.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
    if (vbar) { vbar.textContent = '\uD83D\uDC9D Order by ' + vday + ' for US delivery before Valentine\u2019s Day'; vbar.classList.add('hp-bar-holiday'); }
    if (vx) { vx.textContent = '\uD83D\uDC9D Want it before Valentine\u2019s Day? Order by ' + vday + ' (US).'; vx.hidden = false; }
  } else if (now > vcut && now < new Date(y, 1, 15)) {
    if (vbar) { vbar.textContent = '\u2764 Too late for the 14th? Order now and tell her on Valentine\u2019s Day that her gift is on its way'; vbar.classList.add('hp-bar-holiday'); }
    if (vx) { vx.textContent = '\uD83D\uDC9D Orders now arrive after Valentine\u2019s Day. Tell her on the day that it\u2019s on its way: the card and necklace follow.'; vx.hidden = false; }
  }

  // Their ad showed a Wife, Girlfriend, Daughter, Mom or Sister card: show that card in the photos and put it first, so the page matches the ad.
  // The small script beside the first photo works out which card (from the ad's link) and remembers it for this visit.
  var WHO = /^(wife|girlfriend|daughter|mom|sister)$/.test(window.HA_FOR || '') ? window.HA_FOR : '';
  var WHOSE = 'To My ' + WHO.charAt(0).toUpperCase() + WHO.slice(1), KIN = /^(daughter|mom|sister)$/.test(WHO);
  var ownPhotos = false; // does this page have its gift-box photo with their card in it
  if (WHO) {
    var theirs = function (el, from, to) { var v = el.getAttribute(from); if (v) el.setAttribute(to, v.replace('WHO', WHO)); };
    var named = function (el, at) { var v = el.getAttribute(at); if (v) el.setAttribute(at, v.replace('To My Soulmate', WHOSE)); };
    document.querySelectorAll('.pp-thumb[data-for]').forEach(function (b) {
      theirs(b, 'data-for', 'data-src'); theirs(b, 'data-for-gold', 'data-gold'); named(b, 'data-alt'); named(b, 'data-gold-alt');
      var im = b.querySelector('img'); if (im) im.src = b.getAttribute('data-src');
    });
    document.querySelectorAll('.pp-fin[data-for]').forEach(function (b) { theirs(b, 'data-for', 'data-img'); named(b, 'data-alt'); });
    ownPhotos = !!document.querySelector('.pp-main[data-for]');
    var brow = document.querySelector('.pp-eyebrow');
    if (brow && /Soulmate, Wife/.test(brow.textContent)) brow.textContent = 'With a ' + WHOSE + ' card, or your own words';
    var opts = document.querySelector('.pp-cardopts');
    document.querySelectorAll('.pp-cardopt').forEach(function (fig) {
      var im = fig.querySelector('img'), note = fig.querySelector('figcaption span');
      var is = im && (im.getAttribute('src') || '').indexOf('-' + WHO + '.webp') > 0;
      if (ownPhotos && note && /Shown in our photos/.test(note.textContent)) note.textContent = 'For your one and only';
      if (is) { if (ownPhotos && note) note.textContent = 'Shown in our photos'; fig.parentNode.insertBefore(fig, fig.parentNode.firstChild); }
    });
    var famBox = document.getElementById('pp-fam'), hook = document.querySelector('.pp-hook');
    if (KIN && famBox) { famBox.open = true; opts.parentNode.insertBefore(famBox, opts); } // their cards first, already open
    if (KIN && hook) hook.textContent = { daughter: 'For the daughter you are proud of every day, in words she can keep and read again.', mom: 'For the one who gave you everything, in the words you don’t say often enough.', sister: 'For the one who has known you all along, in words she can keep.' }[WHO];
  }
  // "Create Your Gift" suggests that card on the order page. It never replaces a card they already picked there.
  function buyUrl(base) { return WHO && base.indexOf('order.html') >= 0 ? base + (base.indexOf('?') < 0 ? '?' : '&') + 's=' + WHO : base; }

  // Gallery: a strip of photos (and the video) to swipe through. The small pictures jump to one.
  var main = document.getElementById('pp-main'), track = document.getElementById('pp-track');
  var thumbs = Array.prototype.slice.call(document.querySelectorAll('.pp-thumb')), slides = [], at = 0, mag = null, count = null;
  var calm = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (track && main) {
    var film = track.querySelector('video');
    thumbs.forEach(function (b, i) {
      var s;
      if (i === 0) s = main.parentNode;
      else if (b.hasAttribute('data-video')) s = film.parentNode;
      else { s = document.createElement('div'); s.className = 'pp-slide'; var im = document.createElement('img'); im.className = 'pp-main is-zoom'; im.decoding = 'async'; s.appendChild(im); }
      slides.push(s);
    });
    slides.forEach(function (s) { track.appendChild(s); });
    count = document.createElement('span'); count.className = 'pp-count'; count.setAttribute('aria-hidden', 'true');
    track.parentNode.appendChild(count);
    fillSlides();
    var ticking = false;
    track.addEventListener('scroll', function () {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () { ticking = false; var i = Math.round(track.scrollLeft / (track.clientWidth || 1)); if (i !== at) mark(i); });
    }, { passive: true });
    window.addEventListener('resize', function () { track.scrollLeft = slides[at].offsetLeft - slides[0].offsetLeft; }); // turning the phone keeps the same photo
    if (film) film.addEventListener('click', function () { if (film.paused) { var p = film.play(); if (p && p.catch) p.catch(function () {}); } else film.pause(); });
  }
  function fillSlides() { // keeps the big photos the same as the small ones (their card, and the chosen finish)
    thumbs.forEach(function (b, i) {
      var im = slides[i] && slides[i].querySelector('img'), src = b.getAttribute('data-src');
      if (!im) return;
      if (im.getAttribute('src') !== src) im.src = src;
      im.alt = b.getAttribute('data-alt') || '';
    });
  }
  function mark(i) {
    at = Math.max(0, Math.min(thumbs.length - 1, i));
    thumbs.forEach(function (b, n) { b.classList.toggle('is-active', n === at); if (n === at) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    if (count) count.textContent = (at + 1) + ' / ' + thumbs.length;
    if (mag && thumbs[at]) {
      mag.hidden = thumbs[at].hasAttribute('data-video');
      var card = /images\/cards\/[a-z-]+-(soulmate|wife|girlfriend|daughter|mom|sister)(-gold)?\.webp$/.test(thumbs[at].getAttribute('data-src') || '') && !/-(box|hand)-/.test(thumbs[at].getAttribute('data-src'));
      mag.lastChild.textContent = card ? 'Tap to read' : 'Enlarge';
      mag.setAttribute('aria-label', card ? 'Read the card' : 'Enlarge this photo');
    }
  }
  function goTo(i, now) {
    if (!track) return;
    if (track.scrollTo && 'scrollBehavior' in document.documentElement.style) track.scrollTo({ left: slides[i].offsetLeft - slides[0].offsetLeft, behavior: now || calm ? 'auto' : 'smooth' });
    else track.scrollLeft = slides[i].offsetLeft - slides[0].offsetLeft;
    if (now) mark(i);
  }
  thumbs.forEach(function (b, i) { b.addEventListener('click', function () { goTo(i); }); });

  // Tap a photo or a message card to see it full screen (zoom.js)
  (function () { var z = document.createElement('script'); z.src = 'zoom.js?v=2'; document.head.appendChild(z); })();
  function zoom(list, i) { if (window.HA_ZOOM) window.HA_ZOOM(list, i); }
  var MAG = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.500 10.500L14 14"/></svg>';
  if (main) {
    var openMain = function () {
      var now = 0, list = [], cards = cardZoom.map(function (f) { return f(); });
      thumbs.forEach(function (b, i) {
        if (b.hasAttribute('data-video')) return;
        if (i === at) now = list.length;
        var src = b.getAttribute('data-src'), card = cards.filter(function (c) { return c.src === src; })[0]; // a message card opens with its words in large type
        list.push(card || { src: src, alt: b.getAttribute('data-alt') || '' });
      });
      zoom(list.length ? list : [{ src: main.getAttribute('src'), alt: main.alt }], now);
    };
    var mb = document.createElement('button');
    mb.type = 'button'; mb.className = 'pp-mag'; mb.innerHTML = MAG + '<span>Enlarge</span>';
    mb.setAttribute('aria-label', 'Enlarge this photo');
    main.closest('.pp-main-wrap').appendChild(mb); mag = mb;
    mb.addEventListener('click', openMain);
    main.classList.add('is-zoom');
    if (track) track.addEventListener('click', function (e) { if (e.target.tagName === 'IMG') openMain(); });
    else main.addEventListener('click', openMain);
    mark(0);
  }

  // Card pictures: tapping the picture enlarges the card so it can be read.
  // "Choose this card" opens the order page with that card already chosen.
  var cardWords = {}, cardZoom = [];
  document.querySelectorAll('.pp-cardtext-grid > div').forEach(function (d) {
    var h = d.querySelector('h3'), p = d.querySelectorAll('p');
    if (h && p[0]) cardWords[h.textContent.trim()] = { words: p[0].textContent, sign: p[1] ? p[1].textContent : '' };
  });
  var cardLinks = [], buyBtn = document.querySelector('.pp-cta[href*="order.html"]');
  function pointCards(base) { cardLinks.forEach(function (l) { l.a.href = base + (base.indexOf('?') < 0 ? '?' : '&') + 'c=' + l.card; }); }
  if (buyBtn) {
    var item = (buyBtn.getAttribute('onclick') || '').match(/id:'([^']+)', name:'([^']+)', price:([\d.]+)/);
    document.querySelectorAll('.pp-cardopt').forEach(function (fig) {
      var pic = fig.querySelector('img'), cap = fig.querySelector('figcaption'), title = fig.querySelector('strong');
      var m = pic && (pic.getAttribute('src') || '').match(/-(soulmate|wife|girlfriend|daughter|mom|sister)\.webp$/);
      if (!m || !cap || !title || !item) return;
      var a = document.createElement('a');
      a.className = 'pp-cardgo';
      a.textContent = 'Choose this card';
      a.setAttribute('aria-label', 'Choose this card: ' + title.textContent);
      a.addEventListener('click', function () { // same as the Create Your Gift button: remember the necklace, finish and price
        var sel = window.HA_SEL || {};
        if (window.gtag) gtag('event', 'buy_button_click', { button_location: item[1] + '_card', necklace: item[1], finish: sel.finish || 'silver', card: m[1] });
        try { localStorage.setItem('ha_item', JSON.stringify(Object.assign({ id: item[1], name: item[2], price: parseFloat(item[3]), t: Date.now() }, sel))); } catch (e) {}
      });
      cap.appendChild(a);
      fig.classList.add('is-link');
      var name = title.textContent.trim(), w = cardWords[name] || {}, n = cardZoom.length;
      cardZoom.push(function () { return { src: pic.getAttribute('src'), alt: pic.alt, title: name, words: w.words, sign: w.sign, goText: 'Choose this card', go: function () { a.click(); },
        edit: function () { var h = a.getAttribute('href'); a.setAttribute('href', h + (h.indexOf('?') < 0 ? '?' : '&') + 'edit=1'); a.click(); a.setAttribute('href', h); } }; }); // same button, but opens the card ready to change
      var pb = document.createElement('button');
      pb.type = 'button'; pb.className = 'pp-cardpic'; pb.setAttribute('aria-label', 'Read the ' + name + ' card');
      fig.insertBefore(pb, pic); pb.appendChild(pic);
      pb.insertAdjacentHTML('beforeend', '<span class="pp-mag">' + MAG + '<span>Tap to read</span></span>');
      pb.addEventListener('click', function () { zoom(cardZoom.map(function (f) { return f(); }), n); });
      cardLinks.push({ a: a, card: m[1] });
    });
    pointCards(buyBtn.getAttribute('href'));
    // "Write your own words": opens the order page with a card ready to change
    var line = document.querySelector('.pp-ownline');
    if (line && cardLinks.length) {
      var ob = document.createElement('button');
      ob.type = 'button'; ob.className = 'pp-cardgo pp-owngo'; ob.textContent = 'Write your own words';
      line.parentNode.insertBefore(ob, line.nextSibling);
      ob.addEventListener('click', function () { cardZoom[0]().edit(); });
    }
    document.querySelectorAll('.pp-cta, .pp-sticky a').forEach(function (a) { a.setAttribute('href', buyUrl(a.getAttribute('href'))); });
  }

  // Gold photos: every picture with a data-gold twin follows the chosen finish, so a gold buyer never sees silver.
  function swapFinish(gold) {
    function put(el, attr, val) { // remembers the silver value the first time, then switches
      var keep = 'data-silver-' + attr;
      if (!el.hasAttribute(keep)) el.setAttribute(keep, el.getAttribute(attr) || '');
      var next = gold ? val : el.getAttribute(keep);
      if (el.getAttribute(attr) !== next) el.setAttribute(attr, next); // re-setting the same src would restart a video
    }
    document.querySelectorAll('.pp-thumb[data-gold]').forEach(function (b) {
      put(b, 'data-src', b.getAttribute('data-gold'));
      put(b, 'data-alt', b.getAttribute('data-gold-alt') || '');
      var i = b.querySelector('img');
      if (i) i.src = b.getAttribute('data-src');
    });
    document.querySelectorAll('.pp-cardopt img[data-gold]').forEach(function (i) {
      put(i, 'src', i.getAttribute('data-gold'));
    });
    document.querySelectorAll('video.pp-video[data-gold]').forEach(function (v) {
      put(v, 'poster', v.getAttribute('data-gold-poster'));
      put(v, 'aria-label', v.getAttribute('data-gold-alt'));
      put(v, 'src', v.getAttribute('data-gold'));
      if (v.haOn && v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); } // haOn: on screen right now
    });
  }

  // Finish picker (silver tone / 18k gold finish): swaps the photos and video, the price and the note,
  // and remembers the choice so the Create Your Gift buttons can pass the right price to the pixel.
  var fins = document.querySelectorAll('.pp-fin');
  if (fins.length) {
    var priceEl = document.getElementById('pp-price');
    var noteEl = document.getElementById('pp-fin-note');
    var stickyPrice = document.querySelector('.pp-sticky-price');
    var firstThumb = document.querySelector('.pp-thumb');
    var firstThumbImg = firstThumb && firstThumb.querySelector('img');
    var pick = function (btn) {
      fins.forEach(function (b) {
        var on = b === btn;
        b.classList.toggle('is-on', on);
        b.setAttribute('aria-checked', on ? 'true' : 'false');
      });
      var price = '$' + btn.getAttribute('data-price');
      if (priceEl) priceEl.textContent = price;
      if (stickyPrice) stickyPrice.textContent = price;
      if (noteEl) noteEl.innerHTML = btn.getAttribute('data-note');
      var src = btn.getAttribute('data-img'), alt = btn.getAttribute('data-alt') || '';
      if (main) { main.src = src; main.alt = alt; }
      if (firstThumb) {
        firstThumb.setAttribute('data-src', src); firstThumb.setAttribute('data-alt', alt);
        if (firstThumbImg) firstThumbImg.src = src;
        goTo(0, true);
      }
      // Gold has its own order form, which leads to a gold-only PayPal page, so the buyer can't end up paying for silver.
      var form = btn.getAttribute('data-order') || btn.getAttribute('data-tally');
      if (form) document.querySelectorAll('a[href*="order.html"], a[href*="tally.so/r/"]').forEach(function (a) { a.href = buyUrl(form); });
      if (form) pointCards(form);
      var gold = btn.getAttribute('data-finish') === 'gold';
      swapFinish(gold);
      fillSlides();
      window.HA_SEL = gold ? { finish: 'gold', price: parseFloat(btn.getAttribute('data-price')) } : { finish: 'silver' };
      if (window.gtag) gtag('event', 'select_finish', { finish: gold ? 'gold' : 'silver' });
    };
    fins.forEach(function (b) {
      b.addEventListener('click', function () { pick(b); });
      b.addEventListener('keydown', function (e) {  // arrow keys move between the two options, like radio buttons
        if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].indexOf(e.key) < 0) return;
        e.preventDefault();
        var i = Array.prototype.indexOf.call(fins, b), n = fins[(i + (e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? fins.length - 1 : 1)) % fins.length];
        n.focus(); pick(n);
      });
    });
    window.HA_SEL = { finish: 'silver' };
    // Load the gold photo in the background so switching is instant
    var g = document.querySelector('.pp-fin[data-finish="gold"]');
    if (g) window.addEventListener('load', function () { (new Image()).src = g.getAttribute('data-img'); });
  }

  // Videos (one in the photos, one in "What she sees"): each loads and plays only while visible
  document.querySelectorAll('video.pp-video').forEach(function (vid) {
    if (!('IntersectionObserver' in window)) { vid.setAttribute('controls', ''); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        vid.haOn = e.isIntersecting;
        if (e.isIntersecting) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
        else vid.pause();
      });
    }, { threshold: 0.35 }).observe(vid);
  });

  // Sticky buy bar (phones)
  var sticky = document.getElementById('pp-sticky');
  var cta = document.querySelector('.pp-cta');
  if (sticky && cta && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      var show = !entries[0].isIntersecting;
      sticky.classList.toggle('is-on', show);
      sticky.setAttribute('aria-hidden', show ? 'false' : 'true');
    }).observe(cta);
  }
})();
