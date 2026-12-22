// Old news posts, shared by the gallery's News section and the full archive at /brokenh/news.
// news.json, oldest first: k "news" or "site" (site update), t title, d date, or s the month an undated post was first saved,
// by who posted it (only where the post says), b text, hi 1 if it's in the News section.
const News = (() => {
  const esc = s => s.replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const month = d => MONTHS[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4);
  const when = p => p.d ? +p.d.slice(8) + ' ' + month(p.d) : p.s ? 'Undated, saved ' + month(p.s) : 'Undated';
  const post = p => '<article class="post"><div class="when">' + when(p) + (p.by ? '<br><span>' + esc(p.by) + '</span>' : '') + '</div><div><h4>' + esc(p.t) + '</h4><p class="body">' + esc(p.b) + '</p></div></article>';
  // Undated posts take the year of the post before them.
  const byYear = posts => {
    const years = [];
    let y = '';
    for (const p of posts) {
      y = (p.d || p.s || y).slice(0, 4);
      if (!years.length || years[years.length - 1][0] !== y) years.push([y, []]);
      years[years.length - 1][1].push(p);
    }
    return years;
  };
  const html = posts => byYear(posts).map(([y, ps]) => '<h3 class="year" id="y' + y + '">' + y + '</h3>' + ps.map(post).join('')).join('');
  const load = () => fetch('news.json').then(r => { if (!r.ok) throw new Error('news'); return r.json(); });
  return {html, byYear, load};
})();
