/* Microsoft Clarity: anonymous recordings and heatmaps, so we can see where visitors get stuck.

   It only loads for visitors whose clock is set to a US time zone, because:
   - our customers and ads are in the US
   - visitors in the EU and UK must be asked for consent first, and we don't ask
   - it keeps our own visits from India, and most bots, out of the recordings

   To test it from anywhere, open a page with ?clarity=1 at the end of the address. */
(function () {
  var ID = 'zyziizk9ny'; // Clarity project ID.
  if (!ID) return;

  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var us = /^(US\/|America\/(New_York|Detroit|Kentucky\/|Indiana\/|Indianapolis|Louisville|Chicago|Menominee|North_Dakota\/|Denver|Boise|Phoenix|Los_Angeles|Anchorage|Juneau|Sitka|Metlakatla|Yakutat|Nome|Adak)|Pacific\/Honolulu)/.test(tz);
  if (!us && !/[?&]clarity=1(&|$)/.test(location.search)) return;

  (function (c, l, a, r, i, t, y) {
    c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
    t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
    y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
  })(window, document, 'clarity', 'script', ID);
})();
