/* The HerAlways message card: its ready-made words, and how any words are laid out on it.
   order.js uses this for the "My own words" preview, and the private card maker uses the same file to make
   the picture for ShineOn, so what the customer sees is what gets printed. Positions are on a 1000 x 1000 card. */
window.HA_CARD = (function () {
  var LOVE = 'I love you, always', YOURS = 'Yours, always';
  // 'sides' is the usual card, with words either side of the necklace. 'name' is the Custom Name card, with words above and below it.
  var PARTS = {
    sides: [
      { k: 'title', name: 'Title', tab: 'Title', max: 40, one: true, box: [200, 84, 600, 200] },
      { k: 'left', name: 'Left of the necklace', tab: 'Left', max: 260, box: [82, 358, 246, 350] },
      { k: 'right', name: 'Right of the necklace', tab: 'Right', max: 260, box: [672, 358, 246, 350] },
      { k: 'bottom', name: 'Under the necklace', tab: 'Bottom', max: 150, box: [205, 702, 590, 86] },
      { k: 'sign', name: 'Sign-off', tab: 'Sign-off', max: 40, one: true, box: [250, 792, 500, 68] }],
    name: [
      { k: 'title', name: 'Title', tab: 'Title', max: 40, one: true, box: [200, 84, 600, 200] },
      { k: 'top', name: 'Above the necklace', tab: 'Above', max: 160, box: [285, 308, 430, 124] },
      { k: 'bottom', name: 'Under the necklace', tab: 'Below', max: 160, box: [205, 626, 590, 116] },
      { k: 'sign', name: 'Sign-off', tab: 'Sign-off', max: 40, one: true, box: [250, 780, 500, 80] }]
  };
  var SAMPLE = {
    sides: {
      soulmate: { title: 'To My Soulmate', left: 'You notice when I’m quiet. You make ordinary days feel like the good ones. You are the first person I want to tell everything to.', right: 'You’ve seen me at my worst and loved me anyway. Out of everyone, my heart chose you, and it would choose you again and again.', bottom: 'Wear this close to your heart, so whenever we’re apart, you’ll remember how loved you are.', sign: LOVE },
      wife: { title: 'To My Wife', left: 'I promised you forever, and I mean it more every year. Thank you for the life we’ve built, and every hard day you made easier.', right: 'You are my best friend, my safe place, the best decision I ever made. If I lived it all again, I’d still choose you.', bottom: 'Whenever you wear this, remember: I see all you do, and I love who you are.', sign: YOURS },
      girlfriend: { title: 'To My Girlfriend', left: 'Somewhere along the way, you became my favorite person. Your smile, your kindness, the way you look at me: it all feels like home.', right: 'You make me laugh on my worst days. I don’t say it enough, but I notice everything you do, and I can’t wait for what’s ahead.', bottom: 'Wear this close to your heart and remember: wherever you go, you are loved.', sign: LOVE },
      daughter: { title: 'To My Daughter', left: 'From the day you came into my life, it has been brighter. I have loved watching you become who you are, and I am so proud of you.', right: 'On the days you doubt yourself, remember that I never have. You are braver, kinder and stronger than you know, and I’m always on your side.', bottom: 'Wear this close to your heart, and wherever life takes you, remember that my love goes too.', sign: 'I love you, always' },
      mom: { title: 'To My Mom', left: 'You gave me your time, your patience and your whole heart, and never asked for anything back. I see it more each year.', right: 'So much of the good in me came from you. Thank you for every ride, every worry and every late night. I’m lucky you’re mine.', bottom: 'Whenever you wear this, remember how much you are loved, today and every day.', sign: 'I love you, always' },
      sister: { title: 'To My Sister', left: 'You have seen every side of me and stayed right beside me. You show up when it matters, and make me laugh when no one else can.', right: 'You are stronger and funnier than you give yourself credit for. Life gave me a sister, and I got a best friend too.', bottom: 'Wear this close to your heart, and wherever we are, remember that I’m always on your side.', sign: 'Love you, always' }
    },
    name: {
      soulmate: { title: 'To My Soulmate', top: 'Of all the names in the world, yours is the one my heart says first.', bottom: 'Wear it close, and whenever we’re apart, remember how deeply you are loved.', sign: LOVE },
      wife: { title: 'To My Wife', top: 'I married the best person I know, and I would choose you all over again.', bottom: 'Wear it close, and whenever you do, remember how deeply you are loved.', sign: YOURS },
      girlfriend: { title: 'To My Girlfriend', top: 'Somewhere along the way, you became my favorite person.', bottom: 'Wear it close, and wherever you go, remember that you are loved.', sign: LOVE },
      daughter: { title: 'To My Daughter', top: 'Of all the names I say with love, yours is the one that makes me proudest.', bottom: 'Wear it close, and wherever life takes you, remember that my love goes too.', sign: 'I love you, always' },
      mom: { title: 'To My Mom', top: 'So much of the good in me came from you, and I carry it with me every day.', bottom: 'Wear it close, and whenever you do, remember how deeply you are loved.', sign: 'I love you, always' },
      sister: { title: 'To My Sister', top: 'Life gave me a sister, and I got a best friend too.', bottom: 'Wear it close, and wherever we are, remember that I’m always on your side.', sign: 'Love you, always' }
    }
  };
  var SCRIPT = "'Pinyon Script'", BODY = "'EB Garamond'", CAPS = 'Cinzel', GOLD = '#e3bd68', CREAM = '#fff5dc';
  var CSS = 'https://fonts.googleapis.com/css2?family=Cinzel:wght@600&family=EB+Garamond:wght@600&family=Pinyon+Script&display=swap';

  function tidy(s) { // straight quotes become printed ones, and extra spaces go
    return String(s || '').normalize('NFC').replace(/[\ufe0f\u200d]/g, '').replace(/[\u2010-\u2012]/g, '-').replace(/\r\n?/g, '\n').replace(/(^|[\s(\[“‘—–-])"/g, '$1“').replace(/"/g, '”')
      .replace(/(^|[\s(\[“—–-])'(?=\S)(?!\d\ds?\b|(?:til|tis|twas|cause|em)\b)/gi, '$1‘').replace(/'/g, '’')
      .replace(/[^\S\n]+/g, ' ').replace(/ ?\n ?/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  }
  // Characters the card's lettering has: English and European letters, and everyday punctuation. No emojis.
  function strange(s) {
    var m = String(s || '').normalize('NFC').match(/[^\n\t\u0020-\u007e\u00a0-\u0148\u014a-\u017f\u2010-\u2014\u2018-\u201a\u201c-\u201e\u2026\u20ac\ufe0f\u200d]/gu);
    return m ? m.filter(function (c, i) { return m.indexOf(c) === i; }).join(' ') : '';
  }

  var sheet;
  function fonts(p) { // resolves true when the card's lettering is ready for these words
    if (!document.fonts || !document.fonts.load) return Promise.resolve(false);
    if (!sheet) sheet = new Promise(function (ok) {
      var l = document.createElement('link'); l.rel = 'stylesheet'; l.href = CSS;
      l.onload = function () { ok(true); }; l.onerror = function () { sheet = null; ok(false); }; document.head.appendChild(l);
    });
    var all = 'Aa’' + Object.keys(p).map(function (k) { return tidy(p[k]); }).join('');
    return sheet.then(function () {
      return Promise.all([document.fonts.load('60px ' + SCRIPT, all), document.fonts.load('600 30px ' + BODY, all), document.fonts.load('600 30px ' + CAPS, all.toUpperCase())]);
    }).then(function (r) { return r.every(function (x) { return x.length > 0; }); }, function () { return false; });
  }

  function words(s) { // "I" and "a" stay with the word after them, so they never hang at the end of a line
    var out = [], keep = '';
    s.split(' ').forEach(function (x) { if (/^[“‘(]?[Ia]$/.test(x)) { keep += x + ' '; return; } out.push(keep + x); keep = ''; });
    if (keep) out.push(keep.trim());
    return out;
  }
  function wrap(g, s, w) {
    var out = [];
    s.split('\n').forEach(function (para) {
      var line = '';
      words(para).forEach(function (x) { var n = line ? line + ' ' + x : x; if (line && g.measureText(n).width > w) { out.push(line); line = x; } else line = n; });
      out.push(line);
    });
    return out;
  }
  // Draws the words and returns the parts that don't fit.
  function draw(g, kind, p) {
    var over = [];
    g.save(); g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    function line(k, s, x, y, font, size, min, w, color, gap) {
      if (!s) return;
      var z = size; g.font = font.replace('#', z);
      while (g.measureText(s).width > w && z > min) { z -= 1; g.font = font.replace('#', z); }
      if (g.measureText(s).width > w) over.push(k);
      g.fillStyle = color;
      if (!gap) { g.fillText(s, x, y); return; }
      // Spaced letters, placed one by one because older iPhones can't space them
      var at = x - (g.measureText(s).width + gap * (s.length - 1)) / 2; g.textAlign = 'left';
      for (var i = 0; i < s.length; i++) g.fillText(s[i], at + g.measureText(s.slice(0, i)).width + gap * i, y);
      g.textAlign = 'center';
    }
    function block(k, s, x, mid, w, h, size, lead, even) {
      if (!s) return;
      var z = size, L, lh;
      for (;;) {
        g.font = '600 ' + z + 'px ' + BODY; L = wrap(g, s, w); lh = z * lead;
        var fits = L.length * lh <= h && L.every(function (l) { return g.measureText(l).width <= w; });
        if (fits || z <= 24) { if (!fits) over.push(k); break; }
        z = Math.max(24, z - 1);
      }
      if (even && L.length > 1) for (var t = w - 4; t > w * .5; t -= 4) { // balanced lines, so no word sits alone
        var E = wrap(g, s, t); if (E.length > L.length || E.some(function (l) { return g.measureText(l).width > t; })) break; L = E;
      }
      var end = L.length - 1, two = end > 0 && L[end] && L[end - 1].split(' '); // a last line of one word gets company from the line above
      if (even && end > 1 && L[end].indexOf(' ') < 0 && two.length > 2 && g.measureText(two[two.length - 1] + ' ' + L[end]).width <= w) { L[end] = two.pop() + ' ' + L[end]; L[end - 1] = two.join(' '); }
      g.fillStyle = CREAM;
      L.forEach(function (l, i) { g.fillText(l, x, mid + (i - (L.length - 1) / 2) * lh); });
    }
    var t = tidy(p.title).replace(/\n/g, ' '), m = t.match(/^(to my|for my|to our|to the|to|for)\s+(.+)$/i);
    if (m) { line('title', m[1].toUpperCase(), 500, 127, '600 #px ' + CAPS, 30, 20, 400, GOLD, 9.6); line('title', m[2], 500, 247, '#px ' + SCRIPT, 128, 62, 600, GOLD); }
    else line('title', t, 500, 217, '#px ' + SCRIPT, 118, 56, 620, GOLD);
    if (kind === 'name') {
      block('top', tidy(p.top), 500, 370, 400, 122, 31, 1.2, true);
      block('bottom', tidy(p.bottom), 500, 690, 560, 122, 33, 1.25, true);
    } else {
      block('left', tidy(p.left), 204, 541, 232, 350, 31, 1.21, true);
      block('right', tidy(p.right), 796, 541, 232, 350, 31, 1.21, true);
      block('bottom', tidy(p.bottom), 500, 758, 610, 80, 32, 1.22, true);
    }
    line('sign', tidy(p.sign).replace(/\n/g, ' '), 501, 836, '#px ' + SCRIPT, 62, 40, 500, GOLD);
    g.restore();
    return over;
  }

  // How the words are written in the orders sheet and the alert email, and read back by the card maker
  function toText(kind, p) { return PARTS[kind].map(function (x) { return x.name + ': ' + tidy(p[x.k]); }).join('\n'); }
  function fromText(s) {
    s = '\n' + String(s || '').replace(/\r\n?/g, '\n');
    var kind = /\nAbove the necklace:/.test(s) ? 'name' : 'sides', at = PARTS[kind].map(function (x) { var i = s.indexOf('\n' + x.name + ':'); return { k: x.k, i: i, from: i + x.name.length + 2 }; });
    if (at.some(function (a) { return a.i < 0; })) return null;
    var p = {}; at.forEach(function (a, n) { var v = s.slice(a.from, n + 1 < at.length ? at[n + 1].i : undefined); p[a.k] = (PARTS[kind][n].one ? v.split('\n')[0] : v).trim(); });
    return { kind: kind, parts: p };
  }
  return { PARTS: PARTS, SAMPLE: SAMPLE, tidy: tidy, strange: strange, fonts: fonts, draw: draw, toText: toText, fromText: fromText };
})();
