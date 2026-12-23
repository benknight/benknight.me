// Old message board posts for the gallery's From the board section, from board.json.
// Each thread: t title, look (its colors, in board.css), n an optional note, and posts:
// by the username, who that is (optional), d date (or just the month), h time, b text, q [who, text] for a quote.
const Board = (() => {
  const esc = s => String(s).replace(/[&<>"']/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'})[c]);
  const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const day = d => (d.slice(8) ? +d.slice(8) + ' ' : '') + MONTHS[+d.slice(5, 7) - 1] + ' ' + d.slice(0, 4);
  const time = h => (+h.slice(0, 2) % 12 || 12) + h.slice(2) + (+h.slice(0, 2) < 12 ? ' am' : ' pm');
  const post = (p, i) => '<div class="row' + (i % 2 ? ' alt' : '') + '"><div><b>' + esc(p.by) + '</b>' + (p.who ? '<small>' + esc(p.who) + '</small>' : '') + '</div><div><div class="at">posted ' + day(p.d) + (p.h ? ', ' + time(p.h) : '') + '</div>' +
    (p.q ? '<blockquote><b>' + esc(p.q[0]) + ' wrote:</b>\n' + esc(p.q[1]) + '</blockquote>' : '') + '<div class="text">' + esc(p.b) + '</div></div></div>';
  const thread = t => '<article class="topic"><div class="board ' + t.look + '"><div class="row head"><div>Author</div><div>Topic: ' + esc(t.t) + '</div></div>' + t.posts.map(post).join('') + '</div>' + (t.n ? '<p class="mute">' + esc(t.n) + '</p>' : '') + '</article>';
  const html = threads => threads.map(thread).join('');
  const load = () => fetch('board.json').then(r => { if (!r.ok) throw new Error('board'); return r.json(); });
  return {html, load};
})();
