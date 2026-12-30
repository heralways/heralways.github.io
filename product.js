/* Shared script for the product pages.
   - Delivery estimate as real dates. Most designs: 5-10 US business days.
     Custom Name takes longer: set <body data-eta-min="6" data-eta-max="12">.
   - Christmas cutoff line (US standard: ShineOn production cutoff Dec 17, we order manually, so Dec 15).
   - Valentine's Day cutoff line, worked out from the slowest delivery time (see below).
   - Photo gallery thumbnails, product video that plays only when on screen,
     and a sticky "Create Your Gift" bar on phones whenever the main button is off screen. */
(function () {
  var body = document.body;
  var MIN = parseInt(body.getAttribute('data-eta-min') || '5', 10);
  var MAX = parseInt(body.getAttribute('data-eta-max') || '10', 10);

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

  var now = new Date();
  var y = now.getFullYear();
  var xday = parseInt(body.getAttribute('data-xmas-day') || '15', 10); // Custom Name is made more slowly, so its page sets 14
  var cutoff = new Date(y, 11, xday, 23, 59);
  var start = new Date(y, 10, 15);
  var from = addBusinessDays(now, MIN), to = addBusinessDays(now, MAX);
  var etaText = '🚚 Free shipping · Order today, arrives about ' + fmt(from) + ' – ' + fmt(to) + ' (US)';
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

  // Gallery
  var main = document.getElementById('pp-main');
  document.querySelectorAll('.pp-thumb').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!main) return;
      main.src = btn.getAttribute('data-src');
      main.alt = btn.getAttribute('data-alt') || '';
      document.querySelectorAll('.pp-thumb').forEach(function (b) { b.classList.remove('is-active'); });
      btn.classList.add('is-active');
    });
  });

  // Tap a photo or a message card to see it full screen (zoom.js)
  (function () { var z = document.createElement('script'); z.src = 'zoom.js'; document.head.appendChild(z); })();
  function zoom(list, i) { if (window.HA_ZOOM) window.HA_ZOOM(list, i); }
  var MAG = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="7" cy="7" r="4.6"/><path d="M10.500 10.500L14 14"/></svg>';
  if (main) {
    var openMain = function () {
      var t = Array.prototype.slice.call(document.querySelectorAll('.pp-thumb')), now = 0;
      var list = t.map(function (b, i) { if (b.classList.contains('is-active')) now = i; return { src: b.getAttribute('data-src'), alt: b.getAttribute('data-alt') || '' }; });
      zoom(list.length ? list : [{ src: main.getAttribute('src'), alt: main.alt }], now);
    };
    var mb = document.createElement('button');
    mb.type = 'button'; mb.className = 'pp-mag'; mb.innerHTML = MAG + '<span>Enlarge</span>';
    mb.setAttribute('aria-label', 'Enlarge this photo');
    main.parentNode.appendChild(mb);
    mb.addEventListener('click', openMain);
    main.addEventListener('click', openMain);
    main.classList.add('is-zoom');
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
      var m = pic && (pic.getAttribute('src') || '').match(/-(soulmate|wife|girlfriend)\.webp$/);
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
  }

  // Gold photos: every picture with a data-gold twin follows the chosen finish, so a gold buyer never sees silver.
  var vidOn = false; // is the product video on screen right now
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
    var v = document.querySelector('video.pp-video[data-gold]');
    if (v) {
      put(v, 'poster', v.getAttribute('data-gold-poster'));
      put(v, 'aria-label', v.getAttribute('data-gold-alt'));
      put(v, 'src', v.getAttribute('data-gold'));
      if (vidOn && v.paused) { var p = v.play(); if (p && p.catch) p.catch(function () {}); }
    }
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
        document.querySelectorAll('.pp-thumb').forEach(function (b) { b.classList.toggle('is-active', b === firstThumb); });
      }
      // Gold has its own order form, which leads to a gold-only PayPal page, so the buyer can't end up paying for silver.
      var form = btn.getAttribute('data-order') || btn.getAttribute('data-tally');
      if (form) document.querySelectorAll('a[href*="order.html"], a[href*="tally.so/r/"]').forEach(function (a) { a.href = form; });
      if (form) pointCards(form);
      var gold = btn.getAttribute('data-finish') === 'gold';
      swapFinish(gold);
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

  // Video: load and play only while visible
  var vid = document.querySelector('video.pp-video');
  if (vid && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        vidOn = e.isIntersecting;
        if (e.isIntersecting) { var p = vid.play(); if (p && p.catch) p.catch(function () {}); }
        else vid.pause();
      });
    }, { threshold: 0.35 }).observe(vid);
  } else if (vid) { vid.setAttribute('controls', ''); }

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
