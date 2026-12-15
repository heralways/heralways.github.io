/* HerAlways customer reviews.

   HOW TO ADD A REVIEW (only real reviews from real orders, with the customer's permission):
   1. Copy the example below, remove the // at the start of each line, and fill it in.
   2. product must be one of: forever-love, custom-name, love-knot, infinity-love, interlocking-hearts
   3. name: first name + last initial only (e.g. "Mike R."), unless the customer asked for something else.
   4. text: their words, unedited (fixing an obvious typo is fine; never change the meaning).
   5. rating (1-5) and photo are optional. Put photos in images/reviews/ and only with permission.
   6. Add EVERY genuine review you get for a product, including critical ones. Leaving out the bad ones
      is misleading and is against US FTC rules on reviews. You may leave out spam, abuse or reviews
      that aren't about the product.
   The reviews section on each necklace page stays hidden until that necklace has at least one review.

   Example:
   // { product: 'forever-love', name: 'Mike R.', location: 'Texas', date: '2027-01-08', rating: 5,
   //   text: 'She read the card twice and then made me read it out loud.', photo: 'images/reviews/mike-r.webp' },
*/
window.HA_REVIEWS = [

];

(function () {
  var sec = document.getElementById('reviews');
  if (!sec) return;
  var key = sec.getAttribute('data-product');
  // data-product="all" (the homepage) shows the newest reviews across every necklace.
  var all = key === 'all';
  var NAMES = { 'forever-love': 'Forever Love Necklace', 'custom-name': 'Custom Name Necklace',
    'love-knot': 'Love Knot Necklace', 'infinity-love': 'Infinity Love Necklace',
    'interlocking-hearts': 'Interlocking Hearts Necklace' };
  var list = (window.HA_REVIEWS || []).filter(function (r) { return r && r.text && (all || r.product === key); });
  if (!list.length) return; // nothing to show yet, keep the section hidden

  list.sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); });
  var total = list.length;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  var rated = list.filter(function (r) { return r.rating >= 1 && r.rating <= 5; });
  var summary = sec.querySelector('.rv-summary');
  var n = total;
  var s = n + (n === 1 ? ' review' : ' reviews') + ' from real HerAlways orders';
  if (rated.length) {
    var avg = rated.reduce(function (t, r) { return t + r.rating; }, 0) / rated.length;
    s = '★ ' + avg.toFixed(1) + ' out of 5 · ' + s;
  }
  summary.textContent = s;

  var grid = sec.querySelector('.rv-list');
  if (all) list = list.slice(0, 6);
  list.forEach(function (r) {
    var card = el('figure', 'rv-card');
    if (r.rating >= 1 && r.rating <= 5) {
      var st = el('div', 'rv-stars', '★★★★★'.slice(0, r.rating) + '☆☆☆☆☆'.slice(0, 5 - r.rating));
      st.setAttribute('aria-label', r.rating + ' out of 5 stars');
      card.appendChild(st);
    }
    if (r.photo) {
      var img = el('img', 'rv-photo');
      img.src = r.photo; img.alt = 'Photo from ' + (r.name || 'a customer'); img.loading = 'lazy';
      card.appendChild(img);
    }
    card.appendChild(el('blockquote', 'rv-text', '“' + r.text + '”'));
    var who = (r.name || 'Customer') + (r.location ? ', ' + r.location : '');
    var when = '';
    if (r.date) {
      var d = new Date(r.date + 'T12:00:00');
      if (!isNaN(d)) when = ' · ' + d.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
    }
    var cap = el('figcaption', 'rv-who', who + when + ' · Verified order');
    if (all && NAMES[r.product]) {
      cap.appendChild(document.createTextNode(' · '));
      var a = el('a', null, NAMES[r.product]);
      a.href = r.product + '-necklace.html';
      cap.appendChild(a);
    }
    card.appendChild(cap);
    grid.appendChild(card);
  });
  sec.hidden = false;
})();
