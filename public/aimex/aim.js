// AIM 5 on an XP desktop, wearing the expressions recovered from aim-expressions.com.
// Only expressions with both side panels are shown (SHOW in build_expr.py). expressions.json entries: id, n (name), k (more search words), was (ids of duplicates folded into it), y (year archived), c (group), f (fill colour), s (visitor
// submission), only (no .arf survived; rebuilt from a screenshot). Images are [file, width, height]:
// wm (buddy list watermark), bg (IM wallpaper), ic (buddy icon), mi (mini icon), hd (120x60 banner).
// bl and im are the side panels AIM loaded from the web: {p: [images], t (image repeated behind
// them), once (t does not repeat), mid (t sits halfway down), any (one of these at random on each
// visit), anyat (where that one sits), bg (colour past the picture's end), bgs (the same for each of any), shot (cut from a screenshot), part (a piece is lost),
// rebuilt (not an original: made again; 1 means from the thumbnail, words say from what else)}.
// incomplete.json has the same entries for expressions with a part missing (incomplete.py), plus by, sure, cj (its
// category was judged, not on the old site's lists) and m (the missing parts). It loads after the page is up, and its
// pictures only when seen. AIM's plain look shows where a part is missing.
// The XP screen height the desktop imitates (1024x768). Everything but the wallpaper is enlarged so the browser
// window is this many XP pixels tall; its width follows the window, at least 1024 of them. Phones are not scaled.
const XP_SCREEN_HEIGHT = 768;
const $ = s => document.querySelector(s);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };
const src = i => 'x/' + i[0];
const phone = () => innerWidth <= 760;
const scale = () => phone() ? 1 : Math.max(1, Math.min(2, innerHeight / XP_SCREEN_HEIGHT, innerWidth / 1024));
// What the page opens on: one of these at random each visit. They are the complete ones from the top 10 lists on the
// saved pages of April and August 2003 (visitors' and staff's), in order: Playboy Bunny, Sponge Bob, Carmen Electra,
// Weed, Stars, Simpsons, Slipknot (barcode), X-Men, TMNT, George Foreman Grill, Invader Zim: Gir, Blink 182.
const TOP = ['0044', '0025', 'j032', '0023', '0043', 'h002', 'h003', 'h001', 'h006', '0013', 's001', 's002'];
const FIRST = TOP[Math.random() * TOP.length | 0];
const byId = id => [...all, ...rest].find(e => e.id === id || e.was?.includes(id));
const fromHash = () => byId(decodeURIComponent(location.hash.slice(1))) || byId(FIRST) || all[0];
// shown: complete ones in the picker. extra: incomplete ones in it. pool: what Back, Next, Random and Play all go through, which is
// everything a search, a designer or a category lists. With nothing chosen that is the complete ones only.
let all = [], rest = [], extra = [], pool = [], dice, rolled = false, unfolded = false, groups = [], makers = [], cur = null, shown = [], playing = 0;
const open = new Set();

/* ---- Wearing an expression ---- */
const panel = (box, p, fill) => {
  box.replaceChildren();
  box.style.background = p ? (p.bg ? '#' + p.bg : fill) : '';
  if (!p) return;
  if (p.t) box.style.background = `${p.bg ? '#' + p.bg : fill} url(${src(p.t)})${p.once ? ' no-repeat' : ''}${p.mid ? ` 0 calc(50% + ${p.mid > 1 ? p.mid / 2 : 0}px)` : ''}`;
  const pick = p.any ? [p.any[Math.floor(Math.random() * p.any.length)]] : [];
  for (const i of p.anyat ? p.p : [...p.p, ...pick]) { const m = new Image(i[1], i[2]); m.src = src(i); m.alt = ''; box.append(m); }
  if (pick.length && p.bgs) box.style.backgroundColor = '#' + p.bgs[p.any.indexOf(pick[0])];
  // Pictures the page pinned to a spot.
  for (const [i, at] of [...(p.at || []), ...(p.anyat ? pick.map(i => [i, p.anyat]) : [])]) { const m = new Image(i[1], i[2]); m.src = src(i); m.alt = ''; m.style.position = 'absolute'; for (const k in at) m.style[k] = at[k] + 'px'; box.append(m); }
};
const madeOf = e => {
  if (e.m) return 'missing ' + (e.m.length > 1 ? e.m.slice(0, -1).join(', ') + ' and ' : '') + e.m.at(-1);
  const again = e.im?.rebuilt || e.bl?.rebuilt; if (again) return `rebuilt from ${again === 1 ? 'the thumbnail' : again}`;
  if (e.only) return 'rebuilt from a screenshot';
  const p = [e.bl, e.im].filter(Boolean), shot = p.filter(x => x.shot).length;
  return e.s ? 'sent in by a visitor' : shot ? `${shot > 1 ? 'panels' : 'one panel'} from a screenshot` : 'original files';
};
function wear(e, how) {
  if (!e) return;
  cur = e;
  const fill = e.f ? '#' + e.f : '#ece9d8';
  const fr = $('#blframe');
  fr.style.background = fill;
  panel($('#blstrip'), e.bl, fill);
  $('#list').style.backgroundImage = e.wm ? `url(${src(e.wm)})` : 'none';
  const ad = $('#blad'); ad.replaceChildren();
  const hd = e.hd && e.hd[1] >= 100 && e.hd[1] <= 140 && e.hd[2] <= 80 ? src(e.hd) : 'ui/ad.jpg';
  const m = new Image(); m.src = hd; m.alt = ''; ad.append(m);
  const side = $('#imside'); side.classList.toggle('none', !e.im); panel(side, e.im, '#ece9d8');
  $('#log').style.backgroundImage = e.bg ? `url(${src(e.bg)})` : 'none';
  const b = $('#bicon'); b.replaceChildren(); { const i = new Image(); i.src = e.ic ? src(e.ic) : 'ui/aim48.png'; i.alt = ''; b.append(i); }
  status();
  $('#im .tb b').textContent = `${phone() ? e.n : 'www.aim-expressions.com'} - Instant Message`; tasks();
  for (const x of document.querySelectorAll('.sel')) x.classList.remove('sel');
  for (const x of document.querySelectorAll(`[data-id="${CSS.escape(e.id)}"]`)) { x.classList.add('sel'); if (how !== 'click') x.scrollIntoView({block: 'nearest'}); }
  if (how !== 'load') history.replaceState(null, '', location.pathname + '#' + encodeURIComponent(e.id));
  for (const d of [1, -1]) if (pool.includes(e)) preload(near(d));
  if (rolled) preload(roll());
}
const picsOf = e => [e.wm, e.bg, e.ic, e.hd, ...[e.bl, e.im].flatMap(p => p ? [p.t, ...p.p, ...(p.any || []), ...(p.at || []).map(a => a[0])] : [])].filter(Boolean);
const preload = e => e && Promise.allSettled(picsOf(e).map(i => { const m = new Image(); m.src = src(i); return m.decode(); }));
// Who made it, from credits.json: "By Josh" when something names them, "Probably by Brady" when only the numbering does.
const credit = e => e.by ? (e.sure === 'likely' ? 'Probably by ' : 'By ') : 'Designer unknown';
function status() {
  const n = pool.indexOf(cur), c = $('#credit');
  $('#status').textContent = $('#status').title = cur.m ? `${cur.n}: ${madeOf(cur)}` : `${cur.n}, ${cur.y}: ${madeOf(cur)}`;
  if (cur.im?.rebuilt || cur.bl?.rebuilt) $('#status').textContent = madeOf(cur).replace(/^r/, 'R');
  c.hidden = !makers.length; c.textContent = credit(cur);
  if (cur.by && !makers.some(m => m[0] === cur.by)) c.append(cur.by);
  else if (cur.by) { const b = el('button', '', cur.by); b.title = `Show everything by ${cur.by}`; b.onclick = () => byMaker(cur.by); c.append(b); }
  $('#count').textContent = n >= 0 ? `${n + 1} of ${pool.length}` : cur.m ? 'Incomplete' : `${pool.length} shown`;
  $('#status').classList.toggle('wrap', !!(cur.im?.rebuilt || cur.bl?.rebuilt));
  scope();
}
const byMaker = m => { $('#q').value = ''; $('#grp').value = 'by:' + m; filter(); $('#grid .sel')?.scrollIntoView({block: 'nearest'}); };
const near = d => { const n = pool.indexOf(cur), l = pool.length; return pool[n < 0 ? (d > 0 ? 0 : l - 1) : (n + d + l) % l]; };
const step = d => wear(near(d));
const roll = () => { do dice = pool[Math.random() * pool.length | 0]; while (dice === cur && pool.length > 1); return dice; };
const random = () => { if (!pool.length) return; if (!pool.includes(dice) || dice === cur) roll(); rolled = true; wear(dice); };
// The next one goes on once its pictures are in, so that nothing flashes. playing is a new number for each run.
let run = 0;
const play = on => {
  clearTimeout(playing); playing = 0; const me = ++run;
  if (on && pool.length === 1) wear(pool[0]);
  if (on && pool.length > 1) {
    const turnTo = async () => { const e = near(1); await Promise.race([preload(e), new Promise(r => setTimeout(r, 3000))]); if (me !== run) return; if (!pool.includes(e)) return turnTo(); wear(e); playing = setTimeout(turnTo, 1500); };
    playing = 1; if (pool.includes(cur)) playing = setTimeout(turnTo, 1500); else turnTo();
  }
  $('#playb').textContent = playing ? 'Stop' : 'Play all'; scope();
};
// What the buttons go through, named under them.
function scope() {
  const g = $('#grp').value, q = $('#q').value.trim(), what = g === 'inc' ? 'Incomplete' : g.startsWith('by:') ? `By ${g.slice(3) || 'unknown designers'}` : g || (q ? '' : 'Complete');
  $('#scope').textContent = `${playing ? 'Playing' : 'Buttons use'}: ${q ? `\u201c${q}\u201d${what ? `, ${what}` : ''}` : what} (${pool.length})`;
  for (const b of document.querySelectorAll('.exnav button')) b.disabled = b.id === 'playb' ? pool.length < 2 : !pool.length;
}

/* ---- Search, for the picker and the chat ---- */
const words = s => s.toLowerCase().replace(/['.]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(), joined = s => words(s).replace(/ /g, '');
// Best first: every word matched whole, then the site's own before submissions, then those with side panels,
// then matches in the name itself. Spaces are optional, so "spongebob" finds "Sponge Bob". A designer's name
// adds theirs after the titles with that word; "by brady" finds only theirs.
function find(q, all_ = all) {
  const s = words(q), one = joined(q); if (!s) return q.trim() ? [] : all_;
  const by = s.match(/^(?:(?:made |designed )?by) (.+)/), key = joined(by ? by[1] : q);
  const theirs = key.length < 3 ? [] : all_.filter(e => joined(e.by || 'Unknown').startsWith(key)); if (by && theirs.length) return theirs;
  const hits = [];
  for (const e of all_) {
    const n = words(e.n), t = `${n} ${words(e.k || '')}`.split(' '), w = s.split(' ');
    const whole = w.every(x => t.includes(x)) || [e.n, ...(e.k || '').split(',')].some(x => joined(x) === one);
    if (e.id === q.trim().toLowerCase()) hits.push([9, e]);
    else if (whole || w.every(x => t.some(y => y.startsWith(x))) || [e.n, ...(e.k || '').split(',')].some(x => joined(x).includes(one)))
      hits.push([whole * 8 + !e.s * 4 + (!!e.bl + !!e.im) + (joined(n).includes(one) ? .5 : 0), e]);
  }
  hits.sort((a, b) => b[0] - a[0]);
  const exact = theirs.length && joined(theirs[0].by) === key;
  return [...new Set([...hits.filter(h => !exact || h[0] >= 8).map(h => h[1]), ...theirs.filter(e => e.by), ...hits.map(h => h[1])])];
}

/* ---- Buddy list and picker ---- */
function drawList() {
  const L = $('#list'); L.replaceChildren();
  for (const g of rest.length ? [...groups, {n: 'Incomplete', e: rest}] : groups) {
    const h = el('div', 'g' + (open.has(g.n) ? ' o' : ''), `${g.n} (${g.e.length}/${g.e.length})`); h.dataset.g = g.n; L.append(h);
    if (open.has(g.n)) for (const e of g.e) { const r = el('div', e === cur ? 'sel' : '', e.n); r.dataset.id = e.id; r.setAttribute('role', 'option'); L.append(r); }
  }
}
function filter() {
  const g = $('#grp').value, q = $('#q').value, by = e => (e.by || '') === g.slice(3) && !e.s;
  shown = g === 'inc' ? [] : find(q).filter(e => !g || (g.startsWith('by:') ? (e.by || '') === g.slice(3) : e.c === g));
  // Incomplete ones: a closed folder under everything, open under a category, a designer or a search, or when picked.
  extra = find(q, rest).filter(e => !g || g === 'inc' || (g.startsWith('by:') ? by(e) : e.c === g));
  pool = g || q ? [...shown, ...extra] : shown;
  unfolded = !!q.trim() || !!g; drawGrid();
  if (cur) status();
  if (playing && (pool.length < 2 || !pool.includes(cur))) play(pool.length > 0);
}
function drawGrid() {
  const G = $('#grid'); G.replaceChildren();
  const tile = e => {
    const b = el('button', e === cur ? 'sel' : ''); b.dataset.id = e.id; b.title = e.m ? `${e.n} (${madeOf(e)})` : e.n;
    const t = el('i', 'th'); const i = e.ic || e.im?.p[0] || e.hd || e.wm; if (i) t.dataset.bg = src(i); if (!e.ic) t.classList.add('fit'); b.append(t, el('span', '', e.n)); G.append(b); io.observe(t);
  };
  shown.forEach(tile);
  if (extra.length) { const h = el('button', 'fold', `Incomplete (${extra.length})`); h.setAttribute('aria-expanded', unfolded); G.append(h); if (unfolded) extra.forEach(tile); }
  if (!shown.length && !extra.length) G.append(el('p', '', 'No expressions match.'));
}
const io = new IntersectionObserver(es => { for (const x of es) if (x.isIntersecting) { if (x.target.dataset.bg) x.target.style.backgroundImage = `url(${x.target.dataset.bg})`; io.unobserve(x.target); } }, {rootMargin: '200px'});
$('#list').onclick = ev => {
  const r = ev.target.closest('div[data-g],div[data-id]'); if (!r) return;
  if (r.dataset.g) { open.has(r.dataset.g) ? open.delete(r.dataset.g) : open.add(r.dataset.g); const y = $('#list').scrollTop; drawList(); $('#list').scrollTop = y; }
  else wear(byId(r.dataset.id), 'click');
};
$('#grid').onclick = ev => { const b = ev.target.closest('button'); if (!b) return; if (b.dataset.id) wear(byId(b.dataset.id), 'click'); else {
    // Opening the folder from the full view picks it, as the menu does; closing it goes back.
    const G = $('#grp'); if (!$('#q').value && (!G.value || G.value === 'inc')) { G.value = G.value ? '' : 'inc'; filter(); $('#grid').scrollTop = 0; return; }
    unfolded = !unfolded; drawGrid(); if (unfolded) $('#grid .fold').scrollIntoView({block: 'start'}); } };
$('#q').oninput = $('#grp').onchange = filter;

/* ---- Chat: type a name and it switches ---- */
const post = (who, me, ...bits) => { const p = el('p', me ? 'me' : ''); p.append(el('b', '', who + ': '), ...bits); $('#log').append(p); $('#log').scrollTop = 1e6; };
const link = e => { const b = el('button', '', e.n); b.onclick = () => wear(e); return b; };
function answer(q) {
  const s = words(q);
  if (/^(random|surprise)/.test(s)) { random(); return post('aim-expressions', 0, cur.n); }
  if (s === 'next') { step(1); return post('aim-expressions', 0, cur.n); }
  // Whole-word matches first, then complete ones first.
  const whole = e => { const t = words(`${e.n} ${e.k || ''} ${e.by || ''}`).split(' '); return s.split(' ').every(w => t.includes(w)); };
  const hits = s ? [...find(q), ...find(q, rest)].sort((a, b) => whole(b) - whole(a)) : [];
  if (!hits.length) return post('aim-expressions', 0, `Sorry, I don't have "${q}". Try a band, a team or a movie, or say "random".`);
  wear(hits[0]);
  const more = hits.slice(1, 7), bits = [`Now showing ${hits[0].n}${hits[0].by ? ', ' + credit(hits[0]).toLowerCase() + hits[0].by : ''}${hits[0].m ? ` (${madeOf(hits[0])})` : ''}.`];
  if (more.length) { bits.push(' Also: '); more.forEach((e, i) => bits.push(...(i ? [', '] : []), link(e))); if (hits.length > 7) bits.push(`, and ${hits.length - 7} more`); bits.push('.'); }
  post('aim-expressions', 0, ...bits);
}
const say = $('#say');
const send = () => { const q = say.value.trim(); if (!q) return; post('You', 1, q); sound('imsend'); say.value = ''; $('#send').disabled = true; setTimeout(() => { answer(q); sound('imrcv'); }, REPLY_AFTER); };
say.oninput = () => { $('#send').disabled = !say.value.trim(); };
say.onkeydown = ev => { if (ev.key === 'Enter' && !ev.shiftKey) { ev.preventDefault(); send(); } };
$('#send').onclick = send;

/* ---- Sounds ---- */
// AIM's own files, unaltered: the same bytes came with AIM 4.8 and with 6.8. Most browsers keep a page silent until
// the first click or key. A sound started before then waits, so the door opens at that moment instead.
const REPLY_AFTER = 1000; // ms, so the sound of sending ends before the answer's begins
const audio = window.AudioContext && new AudioContext();
const sounds = Object.fromEntries(['dooropen', 'imsend', 'imrcv'].map(n => [n, audio && fetch(`snd/${n}.wav`).then(r => r.arrayBuffer()).then(b => audio.decodeAudioData(b)).catch(() => null)]));
const sound = async n => { const b = await sounds[n]; if (b) { const s = audio.createBufferSource(); s.buffer = b; s.connect(audio.destination); s.start(); } };
if (audio) for (const t of ['pointerdown', 'pointerup', 'click', 'keydown']) addEventListener(t, () => { if (audio.state !== 'running') audio.resume().catch(() => {}); }, true);

/* ---- Windows, taskbar and menus ---- */
let z = 10;
const wins = {}, icons = {bl: 'di-tb', im: 'di-im', ex: 'di-ex', ie: 'di-ie', np: 'di-np'};
const top = () => Object.values(wins).filter(w => !w.hidden).sort((a, b) => b.style.zIndex - a.style.zIndex)[0];
const tasks = () => {
  const T = $('#tasks'); T.replaceChildren(); const t = top();
  for (const w of Object.values(wins)) { w.classList.toggle('act', w === t); if (w.dataset.off) continue;
    const b = el('button', w === t ? 'act' : ''); b.append(el('span', 'di s ' + icons[w.id]), el('span', '', w.querySelector('.tb b').textContent)); b.title = b.textContent; b.setAttribute('aria-label', b.title);
    b.onclick = () => { if (w === top()) { w.hidden = true; tasks(); } else show(w.id); }; T.append(b); }
};
// A closed window reopens at its default size and place; a minimised one comes back where it was.
function show(id) { const w = wins[id]; if (id === 'ie') browse(); if (w.dataset.off) { delete w.dataset.moved; delete w.dataset.sized; w.classList.remove('full'); place(); } w.hidden = false; delete w.dataset.off; w.style.zIndex = ++z; tasks(); }
const close = w => { w.hidden = true; w.dataset.off = 1; tasks(); };
function place() {
  const S = scale(), W = innerWidth / S, H = innerHeight / S - 30, at = (id, x, y) => { wins[id].style.left = x + 'px'; wins[id].style.top = y + 'px'; };
  $('#xp').style.zoom = S;
  // Icon squares, in whole screen pixels so that every icon is equally sharp.
  const cell = n => Math.floor(n / Math.max(1, Math.floor(n / 75)) * S * devicePixelRatio) / S / devicePixelRatio + 'px';
  $('.icons').style.setProperty('--cw', cell(W)); $('.icons').style.setProperty('--ch', cell(H));
  if (phone()) {
    // Phones: the IM window scaled to the screen, the buddy list behind it at the right edge, and the desktop icons
    // at the left, as on a computer. The picker, the browser and Notepad wait in the taskbar.
    for (const w of Object.values(wins)) { delete w.dataset.moved; delete w.dataset.sized; w.style.width = w.style.height = ''; }
    const s = Math.min(1, W / 507); wins.im.style.zoom = s; wins.ex.style.width = wins.ie.style.width = wins.np.style.width = W + 'px'; wins.np.style.height = H * .75 + 'px'; wins.ex.style.height = Math.min(380, H * .62) + 'px'; wins.ie.style.height = H + 'px';
    const imY = Math.max(0, (H - 433 * s) / s - 6), room = imY * s, free = W - 248, I = $('.icons');
    at('bl', W - 244, 4); at('im', 0, imY); at('ex', 0, 0); at('ie', 0, 0); at('np', 0, 0);
    // One column, tighter on short screens. On the shortest the last ones sit behind the IM window.
    const n = I.childElementCount, ch = Math.max(58, Math.min(82, room / n));
    I.style.setProperty('--cw', Math.min(free, 98) + 'px'); I.style.setProperty('--ch', ch + 'px'); I.style.height = ch * n + 1 + 'px';
    return;
  }
  $('.icons').style.height = '';
  // Ben's arrangement, on a 1239x768 screen: the buddy list near the right edge, the IM window to its left, the picker
  // beside the icons, and Notepad behind those two with its first lines showing. Narrower screens close the gaps
  // first, then narrow the picker and the IM window, then let the IM window cover part of the picker. Wider ones
  // only spread the windows out. The browser opens over these, clear of the icons and the buddy list.
  // Moved or resized windows stay put.
  const mid = (lo, v, hi) => Math.max(lo, Math.min(v, hi)), L = 92, spare = W - 1239, wide = Math.max(1, W / 1239), tall = H / 738;
  const put = (id, x, y, w, h) => {
    const d = wins[id]; if (!d.dataset.sized) { d.style.width = w + 'px'; d.style.height = h + 'px'; }
    if (d.dataset.moved) at(id, mid(60 - d.offsetWidth, d.offsetLeft, W - 60), mid(0, d.offsetTop, H - 30)); else at(id, x, y);
  };
  wins.im.style.zoom = '';
  const k = mid(0, 1 + spare / 50, 1), right = 8 + 16 * k, gap = 8 + 12 * k, bl = W - right - 244, left = (L + 16 * k) * wide;
  const imW = mid(457, bl - gap * 2 - left - 302, 472), im = Math.max(8, Math.min(483 * wide, bl - gap - imW)), exW = mid(302, im - gap - left, 347);
  const blY = Math.max(8, 22 * tall), imY = Math.max(44, 241 * tall), exY = Math.max(8, 150 * tall), npY = Math.max(4, 34 * tall);
  put('bl', bl, blY, 244, mid(333, H - blY - 8, 643)); put('im', im, imY, imW, mid(283, H - imY - 8, 403));
  const exX = Math.max(8, Math.min(left, W - 308, im - gap - exW)), npX = exX + 78 * wide;
  put('ex', exX, exY, exW, mid(243, H - exY - 8, 348));
  put('np', npX, npY, mid(282, bl - gap - npX, 531), mid(203, H - npY - 8, 380));
  const ieW = mid(360, bl - gap - L, 860); put('ie', L + Math.max(0, bl - gap - L - ieW) / 2, Math.max(4, 28 * tall), ieW, mid(260, H - 64 * tall, 660));
}
// Drags stay inside the desktop. The smallest sizes keep every button in view.
const SMALLEST = {bl: [244, 333], im: [457, 283], ex: [302, 243], ie: [362, 263], np: [282, 143]};
function resizer(w, dir) {
  const h = el('i', 'rz ' + dir); w.append(h);
  h.onpointerdown = ev => {
    ev.preventDefault(); h.setPointerCapture(ev.pointerId);
    const S = scale(), {offsetLeft: x, offsetTop: y, offsetWidth: W, offsetHeight: H} = w, [mw, mh] = SMALLEST[w.id], x0 = ev.clientX, y0 = ev.clientY;
    h.onpointermove = e => {
      const dx = (Math.max(0, Math.min(innerWidth, e.clientX)) - x0) / S, dy = (Math.max(0, Math.min(innerHeight - 30 * S, e.clientY)) - y0) / S;
      w.dataset.moved = w.dataset.sized = 1;
      const nw = Math.max(mw, dir.includes('e') ? W + dx : dir.includes('w') ? W - dx : W), nh = Math.max(mh, dir.includes('s') ? H + dy : dir.includes('n') ? H - dy : H);
      Object.assign(w.style, {width: nw + 'px', height: nh + 'px', left: (dir.includes('w') ? x + W - nw : x) + 'px', top: (dir.includes('n') ? y + H - nh : y) + 'px'});
    };
    h.onpointerup = h.onpointercancel = () => { h.onpointermove = null; };
  };
}
for (const w of document.querySelectorAll('.win')) {
  wins[w.id] = w; w.addEventListener('pointerdown', () => { if (w !== top()) { w.style.zIndex = ++z; tasks(); } });
  for (const d of ['n', 's', 'w', 'e', 'nw', 'ne', 'sw', 'se']) resizer(w, d);
  const t = w.querySelector('.tb');
  t.ondblclick = ev => { if (!ev.target.closest('.wb') && !phone()) w.classList.toggle('full'); };
  t.onpointerdown = ev => {
    if (ev.target.closest('.wb') || w.classList.contains('full')) return;
    const s = (+w.style.zoom || 1) * scale(), dx = ev.clientX / s - w.offsetLeft, dy = ev.clientY / s - w.offsetTop; t.setPointerCapture(ev.pointerId);
    t.onpointermove = e => { w.dataset.moved = 1; w.style.left = e.clientX / s - dx + 'px'; w.style.top = Math.max(0, Math.min(innerHeight / s - 60, e.clientY / s - dy)) + 'px'; };
    t.onpointerup = t.onpointercancel = () => { t.onpointermove = null; };
  };
}
// Back to front as the page opens, with the browser minimised. On phones Notepad and the picker start minimised too.
for (const id of ['ie', 'np', 'ex', 'bl', 'im']) wins[id].style.zIndex = ++z;
for (const w of [wins.ie, wins.np]) { w.hidden = phone() || w === wins.ie; }
const MENUS = {
  myaim: [['Choose an expression', () => show('ex')], ['Random expression', random], ['Next expression', () => step(1)], ['Previous expression', () => step(-1)]],
  people: [['Send an instant message', () => show('im')], ['Open every group', () => { groups.forEach(g => open.add(g.n)); open.add('Incomplete'); drawList(); }], ['Close every group', () => { open.clear(); drawList(); }]],
  imfile: [['Clear conversation', () => $('#log').replaceChildren()], ['Close', () => close(wins.im)]],
  npfile: [['Exit', () => close(wins.np)]],
  npedit: [['Copy', () => document.execCommand('copy')], ['Select All', () => getSelection().selectAllChildren($('#note'))]],
  npformat: [['✓ Word Wrap'], ['Font...']], npview: [['Status Bar']], nphelp: [['About Notepad']],
  help: 'Click a name in the buddy list, or type one in the IM window. The arrow keys switch too. Everything here was recovered from the Internet Archive. AIM loaded the side panels from the web, so the ones missing a panel or another part are under Incomplete.',
};
const pop = $('#pop');
const startMenu = on => { $('#startmenu').hidden = !on; $('#start').setAttribute('aria-expanded', on); };
const hidePops = () => { pop.hidden = true; startMenu(false); };
document.addEventListener('click', ev => {
  const m = ev.target.closest('[data-menu]');
  if (m) {
    const it = MENUS[m.dataset.menu]; hidePops(); pop.replaceChildren();
    if (typeof it === 'string') pop.append(el('p', '', it)); else for (const [n, f] of it) { const b = el('button', '', n); b.onclick = f; b.disabled = !f; pop.append(b); }
    const S = scale(), r = m.getBoundingClientRect(); pop.hidden = false; pop.style.left = Math.min(r.left / S, innerWidth / S - 270) + 'px'; pop.style.top = r.bottom / S + 'px'; return;
  }
  const o = ev.target.closest('[data-open]'), a = ev.target.closest('[data-act]');
  if (ev.target.closest('#start')) {
    const h = $('#startmenu').hidden; hidePops(); startMenu(h);
    if (h && !ev.detail) $('#startmenu button:not([hidden])').focus(); // opened with the keyboard
    return;
  }
  hidePops();
  if (o) show(o.dataset.open);
  if (a) { const w = a.closest('.win'); ({min: () => { w.hidden = true; tasks(); }, close: () => close(w), max: () => w.classList.toggle('full'), next: () => step(1), prev: () => step(-1), random, chat: random, ieback: () => turn(-1), iefwd: () => turn(1), iehome: home, fav: () => favorites($('#fav').hidden), play: () => play(!playing)})[a.dataset.act]?.(); }
});
document.addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { hidePops(); play(false); }
  if (/INPUT|TEXTAREA|SELECT/.test(ev.target.tagName) || ev.target.closest?.('#np, #fav, .iebox') || ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const d = {ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1}[ev.key]; if (d) { ev.preventDefault(); step(d); }
});
const tick = () => { $('#clock').textContent = new Date().toLocaleTimeString([], {hour: 'numeric', minute: '2-digit'}); };
tick(); setInterval(tick, 5000);
addEventListener('resize', place);
addEventListener('hashchange', () => wear(fromHash(), 'load'));

/* ---- Site layouts ---- */
// site.json lists the three designs and their saved pages. The window keeps its own Back and Forward, apart from the browser's.
const ADDRESS = 'http://www.aim-expressions.com/';
let eras = [], trail = [], spot = -1;
const saved = u => { for (const g of eras) for (const p of g.pages) if (g.u + p.f === u) return {...p, g}; };
const months = 'January February March April May June July August September October November December'.split(' ');
const load = () => { const v = trail[spot], f = $('#ieframe'); if (!v || f.dataset.u === v.u + v.a) return; f.dataset.u = v.u + v.a; f.contentWindow.location.replace(new URL(v.u, document.baseURI)); };
const era = () => {
  const v = trail[spot], p = saved(v.u); $('#ieurl').textContent = v.a; $('#era').title = v.a;
  eras.forEach((g, i) => $('#eras').children[i]?.setAttribute('aria-selected', g === p.g));
  $('#ieback').disabled = spot < 1; $('#iefwd').disabled = spot > trail.length - 2;
  $('#ietitle').textContent = 'AIM-Expressions.com - Microsoft Internet Explorer';
  $('#iestatus').replaceChildren(`${p.n}, saved ${months[p.t.slice(4, 6) - 1]} ${+p.t.slice(6, 8)}, ${p.t.slice(0, 4)}${p.m ? ', with news from other saved copies' : ''}. `, ...(p.x ? [] : [Object.assign(el('a', '', 'See the archived page'), {href: `https://web.archive.org/web/${p.t}/${p.a}`, target: '_blank', rel: 'noopener'})]));
  tasks(); mark(p);
};
const visit = (u, a) => { if (trail[spot]?.u === u && trail[spot].a === a) return; trail = [...trail.slice(0, spot + 1), {u, a}]; spot++; era(); };
const turn = n => { if (trail[spot + n]) { spot += n; era(); load(); } };
const goTo = (g, p) => { visit(g.u + p.f, p.a); load(); };
const home = () => { const {g} = saved(trail[spot].u); goTo(g, g.pages[0]); };
/* The page list: a folder per design. A list of expressions takes one row, with its page numbers behind the name. */
const PARTS = [['home'], ['list', 'Expressions'], ['creator', 'Expression Creator'], ['about', 'About the site'], ['form', 'Forms']];
const fold = (f, on) => { f.firstChild.setAttribute('aria-expanded', on); f.lastChild.hidden = !on; };
const drawFavs = () => $('#favlist').replaceChildren(...eras.map(g => {
  const f = el('div'), b = el('button', 'ffold'), box = el('div');
  b.append(el('span', 'di di-ex s'), el('b', '', g.s)); b.title = g.n; b.onclick = () => fold(f, box.hidden);
  for (const [k, title] of PARTS) {
    const rows = new Map();
    for (const p of g.pages) if (p.k === k) { const [, n, i] = p.n.match(/^(.*?)(?:, page (\d+))?$/); if (!rows.has(n)) rows.set(n, []); rows.get(n).push([+i || 1, p]); }
    if (rows.size && title) box.append(el('h3', '', title));
    for (const [n, ps] of rows) {
      const r = el('div', 'frow'), many = ps.length > 1 || ps[0][0] > 1; ps.sort((a, b) => a[0] - b[0]);
      const link = (text, p, own) => { const x = el('button', '', text); if (own) x.dataset.u = g.u + p.f; x.title = `${p.n}\n${p.a}\nSaved ${p.d}`; x.onclick = () => { goTo(g, p); if (phone()) favorites(false); }; r.append(x); return x; };
      link(k === 'creator' ? n.replace(/^.*: /, '') : n, ps[0][1], !many);
      if (many) for (const [i, p] of ps) link(i, p, true).setAttribute('aria-label', `${n}, page ${i}`);
      box.append(r);
    }
  }
  f.append(b, box); fold(f, false); return f;
}));
const mark = p => {
  if (!$('#favlist').firstChild) return;
  $('#favlist [aria-current]')?.removeAttribute('aria-current');
  eras.forEach((g, i) => { const f = $('#favlist').children[i], now = g === p.g; if (now !== (f.dataset.now === '1')) { fold(f, now); f.dataset.now = now ? '1' : ''; } });
  const x = $(`#favlist [data-u="${CSS.escape(p.g.u + p.f)}"]`); x.setAttribute('aria-current', 'page');
  x.closest('.frow').parentElement.hidden = false; x.closest('.frow').parentElement.previousSibling.setAttribute('aria-expanded', true);
  const l = $('#favlist'), a = x.getBoundingClientRect(), b = l.getBoundingClientRect(), S = scale(); // scrolls only the list, never the desktop
  if (a.top < b.top) l.scrollTop -= (b.top - a.top) / S + 30; else if (a.bottom > b.bottom) l.scrollTop += (a.bottom - b.bottom) / S + 30;
};
const favorites = on => { const inside = $('#fav').contains(document.activeElement); $('#fav').hidden = !on; $('#favb').setAttribute('aria-expanded', on); if (on) mark(saved(trail[spot].u)); else if (inside) $('#favb').focus(); };
$('#fav').addEventListener('keydown', ev => {
  if (ev.key === 'Escape') { ev.stopPropagation(); favorites(false); return; }
  const b = [...$('#favlist').querySelectorAll('button')].filter(x => x.offsetParent), i = b.indexOf(document.activeElement), f = document.activeElement.closest('#favlist > div'); if (i < 0) return;
  const to = {ArrowDown: b[i + 1], ArrowUp: b[i - 1], Home: b[0], End: b.at(-1), ArrowLeft: f.firstChild, ArrowRight: b[i + 1]}[ev.key];
  if (document.activeElement === f.firstChild && /ArrowLeft|ArrowRight/.test(ev.key) && f.lastChild.hidden === (ev.key === 'ArrowRight')) { ev.preventDefault(); fold(f, ev.key === 'ArrowRight'); return; }
  if (to) { ev.preventDefault(); to.focus(); }
});
// The old page loads in the background once the desktop is up, or as soon as the window is opened.
const browse = () => load();
// Expression links in the old pages put that expression on, as clicking them did in AIM.
$('#ieframe').onload = () => {
  const d = $('#ieframe').contentDocument; if (!d) return;
  // While the window is closed the browser skips a page's backgrounds and fonts, so they are asked for here.
  for (const u of new Set([...d.querySelectorAll('[background]')].map(x => new URL(x.getAttribute('background'), d.baseURI).href).concat(picsIn(d)))) new Image().src = u;
  for (const f of d.fonts) f.load().catch(() => {});
  d.addEventListener('pointerdown', () => { eraList(false); show('ie'); });
  d.addEventListener('click', ev => {
    const a = ev.target.closest('a, area'); if (!a) return; ev.preventDefault(); if ('off' in a.dataset) return;
    const h = a.getAttribute('href') || '', e = byId(a.dataset.ex);
    if (e) { wear(e); show('bl'); show('im'); if (phone()) { wins.ie.hidden = true; tasks(); } }
    else if (a.dataset.in) (d.getElementById(h.slice(1)) || d.getElementsByName(h.slice(1))[0])?.scrollIntoView();
    else if (a.dataset.u) { const p = saved(trail[spot].u.replace(/[^/]*$/, h)); goTo(p.g, p); }
  });
  // Links, buttons and menus that led to pages nobody saved: not-allowed pointer (the pages' own style), and nothing happens.
  d.addEventListener('mousedown', ev => { if (ev.target.closest('[data-off]')) ev.preventDefault(); });
  for (const i of d.querySelectorAll('[data-offmap]')) i.addEventListener('mousemove', ev => {
    const r = i.getBoundingClientRect(), x = ev.clientX - r.x, y = ev.clientY - r.y;
    i.style.cursor = i.dataset.offmap.split(';').some(c => { const [a, b, s, t] = c.split(','); return x >= a && x <= s && y >= b && y <= t; }) ? 'not-allowed' : '';
  });
};
// The address field opens a list of the three designs, on the row of the one on show.
const drawEras = () => $('#eras').replaceChildren(...eras.map(g => { const b = el('button'); b.setAttribute('role', 'option'); b.append(el('span', 'di di-ie s'), `${ADDRESS} (${g.s})`); b.onclick = () => { eraList(false); goTo(g, g.pages[0]); $('#era').focus(); }; b.onpointerenter = () => b.focus(); return b; }));
const eraList = on => { $('#eras').hidden = !on; $('#era').setAttribute('aria-expanded', on); if (on) $('#eras [aria-selected=true]').focus(); };
$('#era').onclick = () => eraList($('#eras').hidden);
$('.iebox').addEventListener('keydown', ev => {
  const b = [...$('#eras').children], i = b.indexOf(document.activeElement), d = {ArrowDown: 1, ArrowUp: -1}[ev.key];
  if (d) { ev.preventDefault(); if ($('#eras').hidden) eraList(true); else b[Math.max(0, Math.min(b.length - 1, i + d))].focus(); }
  else if (ev.key === 'Escape' && !$('#eras').hidden) { ev.stopPropagation(); eraList(false); $('#era').focus(); }
});
$('.iebox').addEventListener('focusout', ev => { if (!$('.iebox').contains(ev.relatedTarget)) eraList(false); });

/* ---- Notepad ---- */
// The words are in index.html, so search engines read them too.
const note = $('#note');
new ResizeObserver(() => note.classList.toggle('fits', note.scrollHeight <= note.clientHeight)).observe(note);
// A link in the story to an expression (#id) wears it; its windows come forward so the change shows.
note.addEventListener('click', ev => { if (ev.target.closest('a[href*="#"]')) { show('bl'); show('im'); } });

// The pictures a document's style sheets name.
const picsIn = d => [...new Set([...d.styleSheets].flatMap(s => [...s.cssRules].flatMap(r => [...r.cssText.matchAll(FILE)].map(m => new URL(m[1], s.href || d.baseURI).href))))];
const FILE = /url\("?([^")]+\.(?:png|jpg|gif|svg))"?\)/g;
/* ---- Pictures ready before they are needed ---- */
// Browsers fetch a style sheet's pictures only when something using them shows, so the Start menu and the windows
// would draw in pieces the first time. These are all fetched as the page opens and kept in memory.
const ready = picsIn(document).map(u => { const m = new Image(); m.fetchPriority = 'high'; m.src = u; return m; });
// Once the page is up: the picker's icons and the browser's first page, then every complete expression, one picture
// at a time with a pause between, since the host challenges visitors who ask for too much at once. That last part is 7 MB, so it is skipped on mobile data, slow connections and data savers.
const warm = async (files, atOnce = 4, wait = 0) => { const q = [...new Set(files)]; await Promise.all(Array.from({length: atOnce}, async () => { while (q.length) { const m = new Image(); m.fetchPriority = 'low'; m.src = 'x/' + q.shift(); await m.decode().catch(() => {}); if (wait) await new Promise(r => setTimeout(r, wait)); } })); };
const warmUp = async () => {
  if (document.readyState !== 'complete') await new Promise(r => addEventListener('load', r, {once: true}));
  await warm(all.map(e => (e.ic || e.im?.p[0] || e.hd || e.wm)?.[0]).filter(Boolean));
  if (trail.length) load();
  const c = navigator.connection; if (c && (c.saveData || c.type === 'cellular' || /2g|3g/.test(c.effectiveType))) return;
  await warm(all.flatMap(picsOf).map(i => i[0]), 1, 100);
};

const section = (label, rows) => { const o = Object.assign(el('optgroup'), {label}); o.append(...rows.map(([t, c, v]) => new Option(`${t} (${c})`, v))); return o; };
Promise.all([fetch('expressions.json').then(r => r.json()), fetch('site.json').then(r => r.ok ? r.json() : []).catch(() => []), fetch('credits.json').then(r => r.ok ? r.json() : {}).catch(() => ({}))]).then(([d, s, who]) => {
  all = d; const m = new Map(); for (const e of all) { if (!m.has(e.c)) m.set(e.c, []); m.get(e.c).push(e); }
  groups = [...m].map(([n, e]) => ({n, e}));
  const n = new Map(); for (const e of all) { const c = who[e.id]; e.by = c?.by || ''; e.sure = c?.sure; n.set(e.by, (n.get(e.by) || 0) + 1); }
  if (n.size > 1) makers = [...n].sort((a, b) => !a[0] - !b[0] || b[1] - a[1] || a[0].localeCompare(b[0]));
  $('#grp').append(new Option(`Complete (${all.length})`, ''), section('By category', groups.map(g => [g.n, g.e.length, g.n])), ...(makers.length ? [section('By designer', makers.map(([a, c]) => [a || 'Unknown', c, 'by:' + a]))] : []));
  eras = s; if (s.length) {
    for (const x of document.querySelectorAll('[data-open=ie]')) x.hidden = false;
    drawEras(); drawFavs();
    const g = s.find(g => g.u.includes('2003-08')) || s[0]; visit(g.u + 'index.html', g.pages[0].a);
  }
  else close(wins.ie);
  filter(); drawList(); place();
  if (phone()) wins.ex.hidden = true; show('im');
  wear(fromHash(), 'load');
  warmUp();
  // The incomplete ones come after, so the page is ready as soon as before.
  fetch('incomplete.json').then(r => r.ok ? r.json() : []).catch(() => []).then(d => {
    rest = d; if (!d.length) return;
    $('#grp').options[0].after(new Option(`Incomplete (${d.length})`, 'inc'));
    const y = $('#list').scrollTop, x = $('#grid').scrollTop; drawList(); filter(); $('#list').scrollTop = y; $('#grid').scrollTop = x;
    const e = fromHash(); if (e.m) wear(e, 'load');
  });
  sound('dooropen');
  post('aim-expressions', 0, 'Type a band, a movie, a car or a team and I\'ll switch your expression. Or say "random".');
});
