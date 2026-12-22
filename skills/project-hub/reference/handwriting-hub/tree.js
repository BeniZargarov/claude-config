/* PC file tree for the hub. Reads doc tree/current = {entries:[{p, n?}], updated}. */
{
const ROOT = document.getElementById('tree-root');
if (ROOT) {
ROOT.innerHTML =
  '<div class="tr-win">' +
    '<div class="tr-bar">' +
      '<div class="tr-title">Project <svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="M3 4.5l3 3 3-3"/></svg></div>' +
      '<div class="tr-sp"></div>' +
      '<label class="tr-search"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><circle cx="7" cy="7" r="4.5"/><path d="M10.5 10.5l3.5 3.5"/></svg><input id="tr-q" type="search" placeholder="Filter names" aria-label="Filter by name" autocomplete="off"></label>' +
      '<button type="button" class="tr-btn" id="tr-expand" title="Expand All" aria-label="Expand all"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 3.5l4 3 4-3M4 9l4 3 4-3"/></svg></button>' +
      '<button type="button" class="tr-btn" id="tr-collapse" title="Collapse All" aria-label="Collapse all"><svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4 6.5l4-3 4 3M4 12.5l4-3 4 3"/></svg></button>' +
    '</div>' +
    '<div class="tr-msg" id="tr-msg" hidden></div>' +
    '<div class="tr-tree" id="tr-tree" tabindex="0" role="tree" aria-label="Project files">' +
      '<div class="tr-empty" id="tr-empty">Loading the file list\u2026</div>' +
      '<div class="tr-rows" id="tr-rows"></div>' +
    '</div>' +
    '<div class="tr-foot">' +
      '<div id="tr-stat">Waiting for data</div>' +
      '<div>Names only. The PC session refreshes this list when files on the PC change.</div>' +
    '</div>' +
  '</div>';

const $ = id => document.getElementById('tr-' + id);
const KEY = 'pctree.expanded.v1';
const svg = (inner, cls) => '<svg class="tr-ic ' + (cls || '') + '" viewBox="0 0 16 16" fill="none" stroke-width="1" aria-hidden="true">' + inner + '</svg>';
const PAGE = '<path d="M3.5 1.5h6l3 3v10h-9z" fill="var(--pg-f)" stroke="var(--pg-s)"/><path d="M9.5 1.5v3h3" stroke="var(--pg-s)"/>';
const folder = k => svg('<path d="M1.5 3.5h4.3l1.5 1.5h7.2v8.5h-13z" fill="var(--' + k + '-f)" stroke="var(--' + k + '-s)"/>');
const ICONS = {
  module: svg('<path d="M1.5 3.5h4.3l1.5 1.5h7.2v8.5h-13z" fill="var(--fd-f)" stroke="var(--fd-s)"/><rect x="8.5" y="8.5" width="6" height="6" rx="1" fill="var(--blue-s)"/>'),
  java: svg('<circle cx="8" cy="8" r="6.5" fill="var(--blue-f)" stroke="var(--blue-s)"/><path d="M10.2 6.2A2.7 2.7 0 1 0 10.2 9.8" stroke="var(--blue-s)" stroke-width="1.4"/>'),
  cls: svg('<circle cx="8" cy="8" r="6.5" fill="var(--fd-f)" stroke="var(--fd-s)"/><path d="M10.2 6.2A2.7 2.7 0 1 0 10.2 9.8" stroke="var(--fd-s)" stroke-width="1.4"/>'),
  py: svg('<path d="M8 1.5c-3 0-3 1.3-3 2.3V5.5h3.2v.7H3.6c-1.3 0-2.1 1-2.1 2.8s.8 2.7 2.1 2.7H5V9.8c0-1 .8-1.8 1.8-1.8h3c.9 0 1.6-.7 1.6-1.6V3.8C11.4 2.6 10.4 1.5 8 1.5z" fill="#3c78aa"/><path d="M8 14.5c3 0 3-1.3 3-2.3v-1.7H7.8v-.7h4.6c1.3 0 2.1-1 2.1-2.8s-.8-2.7-2.1-2.7H11v1.9c0 1-.8 1.8-1.8 1.8h-3c-.9 0-1.6.7-1.6 1.6v2.6c0 1.2 1 2.3 3.4 2.3z" fill="#f5c623"/>'),
  text: svg(PAGE + '<path d="M5.5 7.5h5M5.5 9.5h5M5.5 11.5h3" stroke="var(--pg-s)"/>'),
  image: svg(PAGE + '<path d="M4.5 12.5l2.3-3 1.7 2 1.2-1.4 1.8 2.4z" fill="var(--tr-green)"/><circle cx="6.3" cy="6.8" r="1" fill="var(--tr-green)"/>'),
  xml: svg('<path d="M5.5 4L2 8l3.5 4M10.5 4L14 8l-3.5 4" stroke="var(--tr-orange)" stroke-width="1.5"/>'),
  iml: svg(PAGE + '<rect x="5.5" y="7.5" width="5" height="5" rx=".8" fill="var(--blue-s)" stroke="none"/>'),
  ignore: svg(PAGE + '<circle cx="8" cy="10" r="2.5" stroke="var(--pg-s)"/><path d="M6.3 11.7l3.4-3.4" stroke="var(--pg-s)"/>'),
  term: svg('<rect x="1.5" y="2.5" width="13" height="11" rx="1.5" fill="var(--pg-f)" stroke="var(--pg-s)"/><path d="M4 6l2 2-2 2M7.5 10.5H11" stroke="var(--pg-s)" stroke-width="1.2"/>'),
  jar: svg('<path d="M4 3.5h8v1.5l1 1v7.5a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6l1-1z" fill="var(--pg-f)" stroke="var(--tr-brown)"/><path d="M3 7.5h10" stroke="var(--tr-brown)"/>'),
  bin: svg(PAGE + '<path d="M5.5 7v4M10.5 7v4" stroke="var(--pg-s)"/><rect x="7" y="7" width="2" height="4" rx="1" stroke="var(--pg-s)"/>'),
  page: svg(PAGE),
  folder: folder('fd'), src: folder('src'), res: folder('res'), tst: folder('tst'), exc: folder('exc')
};
const CHEV = '<svg viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="1.4" aria-hidden="true"><path d="M4.5 2.5L8 6l-3.5 3.5"/></svg>';
const EXT = {java:'java', class:'cls', py:'py', pyc:'bin', txt:'text', tsv:'text', csv:'text', json:'text', md:'text', log:'text', yml:'text', yaml:'text', cfg:'text', ini:'text', toml:'text', properties:'text',
  png:'image', jpg:'image', jpeg:'image', gif:'image', bmp:'image', svg:'image', webp:'image', xml:'xml', iml:'iml', gitignore:'ignore', gitattributes:'ignore',
  cmd:'term', bat:'term', sh:'term', ps1:'term', jar:'jar', safetensors:'bin', model:'bin', bin:'bin', pt:'bin', pth:'bin', ckpt:'bin', pkl:'bin', npy:'bin', onnx:'bin', zip:'jar'};

function fileIcon(name) {
  const n = name.toLowerCase();
  if (n === 'mvnw') return 'term';
  const i = n.lastIndexOf('.');
  if (i < 0) return 'page';
  return EXT[n.slice(i + 1)] || (i === 0 ? 'ignore' : 'text');
}
function folderKind(path, name) {
  const p = path.toLowerCase();
  if (p === 'src/main/java/' || p === 'src/main/python/') return 'src';
  if (p === 'src/test/java/' || p === 'src/test/python/') return 'tst';
  if (/^src\/(main|test)\/resources\/$/.test(p)) return 'res';
  if (/^(target|\.venv|venv|build|out)\/$/.test(p) || name === '__pycache__') return 'exc';
  if (name.startsWith('.')) return 'hid';
  return 'fd';
}

// ---------- state ----------
let data = null, root = null, flat = [], selPath = '', query = '';
let expanded = null; // Set of folder paths; null until defaults applied
try { const s = JSON.parse(localStorage.getItem(KEY)); if (Array.isArray(s)) expanded = new Set(s.map(String)); } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...expanded])); } catch (e) {} };

function build(entries) {
  const top = {name: 'HandwritingHelper', path: '', dir: true, kids: new Map(), notes: []};
  const ensure = path => { // path ends with '/' or is ''
    let node = top, acc = '';
    for (const part of path.split('/').filter(Boolean)) {
      acc += part + '/';
      if (!node.kids.has(part) || !node.kids.get(part).dir) node.kids.set(part, {name: part, path: acc, dir: true, kids: new Map(), notes: []});
      node = node.kids.get(part);
    }
    return node;
  };
  for (const e of Array.isArray(entries) ? entries : []) {
    if (!e || typeof e.p !== 'string') continue;
    const p = e.p.replace(/\\/g, '/').replace(/^\/+/, '');
    if (e.n != null) { ensure(p.endsWith('/') || !p ? p : p + '/').notes.push(String(e.n)); continue; }
    if (p.endsWith('/')) { ensure(p); continue; }
    const i = p.lastIndexOf('/');
    const parent = ensure(i < 0 ? '' : p.slice(0, i + 1)), name = p.slice(i + 1);
    if (name && !parent.kids.has(name)) parent.kids.set(name, {name, path: p, dir: false});
  }
  return top;
}
const cmp = (a, b) => (b.dir - a.dir) || a.name.localeCompare(b.name, undefined, {sensitivity: 'base', numeric: true});
const sorted = n => [...n.kids.values()].sort(cmp);

function defaults(top) {
  const set = new Set(['']);
  const want = ['src/', 'src/main/', 'src/main/python/', 'src/main/python/decipherai/'];
  (function walk(n, chain) {
    for (const k of n.kids.values()) if (k.dir) {
      const lp = k.path.toLowerCase(), c = chain.concat(k.path);
      if (want.includes(lp)) set.add(k.path);
      if (lp.startsWith('src/main/java/') && k.name.toLowerCase() === 'notebook') c.forEach(x => set.add(x));
      walk(k, c);
    }
  })(top, []);
  return set;
}

// ---------- flatten visible rows ----------
function matches(name) { return query && name.toLowerCase().includes(query); }
function flatten() {
  const out = [];
  let keep = null, lead = null;
  if (query) { // show matches, their ancestors and what is inside matching folders; auto-open only ancestors of matches
    keep = new Set(); lead = new Set();
    (function walk(n, anc, inMatch) {
      const self = matches(n.name);
      if (self || inMatch) { keep.add(n.path); anc.forEach(a => keep.add(a)); }
      if (self) anc.forEach(a => lead.add(a));
      if (n.dir) for (const k of n.kids.values()) walk(k, anc.concat(n.path), self || inMatch);
    })(root, [], false);
  }
  (function walk(n, depth, parent) {
    if (keep && !keep.has(n.path)) return;
    const auto = lead && lead.has(n.path);
    const open = n.dir && (expanded.has(n.path) || auto);
    out.push({node: n, depth, open, parent});
    if (!open) return;
    for (const k of sorted(n)) walk(k, depth + 1, n.path);
    if (!keep) n.notes.forEach((t, i) => out.push({note: t, depth: depth + 1, parent: n.path, key: n.path + '\u0000note' + i}));
  })(root, 0, null);
  return out;
}

function nameEl(text) {
  const s = document.createElement('span');
  s.className = 'tr-name';
  const i = query ? text.toLowerCase().indexOf(query) : -1;
  if (i < 0) { s.textContent = text; return s; }
  const m = document.createElement('mark');
  m.textContent = text.slice(i, i + query.length);
  s.append(text.slice(0, i), m, text.slice(i + query.length));
  return s;
}

const key = r => r.note ? r.key : r.node.path;

function draw() {
  const box = $('rows');
  if (!root) { box.replaceChildren(); return; }
  flat = flatten();
  if (!flat.some(r => key(r) === selPath)) selPath = flat.length ? key(flat[0]) : '';
  const frag = document.createDocumentFragment();
  flat.forEach((r, idx) => {
    const row = document.createElement('div');
    row.className = 'tr-row';
    row.id = 'tr-r' + idx;
    row.dataset.i = idx;
    row.setAttribute('role', 'treeitem');
    row.setAttribute('aria-level', r.depth + 1);
    row.style.paddingLeft = (6 + r.depth * 18) + 'px';
    for (let d = 1; d <= r.depth; d++) {
      const g = document.createElement('span'); g.className = 'tr-g'; g.style.left = (14 + (d - 1) * 18) + 'px'; row.append(g);
    }
    const chev = document.createElement('span'); chev.className = 'tr-chev';
    const ic = document.createElement('span'); ic.style.display = 'contents';
    if (r.note) {
      row.classList.add('tr-note');
      row.append(chev, ic, nameEl(r.note));
      ic.innerHTML = svg('', ''); // blank spacer, static markup
    } else {
      const n = r.node;
      if (n.dir) {
        chev.innerHTML = CHEV;
        row.setAttribute('aria-expanded', r.open);
        if (r.open) row.classList.add('tr-open');
        const k = n.path === '' ? 'module' : folderKind(n.path, n.name);
        if (k === 'hid') row.classList.add('tr-hidden-f');
        if (k === 'exc') row.classList.add('tr-exc');
        ic.innerHTML = ICONS[k === 'hid' || k === 'fd' ? 'folder' : k] || ICONS.folder;
      } else {
        ic.innerHTML = ICONS[fileIcon(n.name)];
        if (n.name.startsWith('.')) row.classList.add('tr-hidden-f');
      }
      row.append(chev, ic, nameEl(n.name));
      if (n.path === '') { const p = document.createElement('span'); p.className = 'tr-path'; p.textContent = 'main PC'; row.append(p); }
    }
    if (key(r) === selPath) { row.classList.add('tr-sel'); row.setAttribute('aria-selected', 'true'); }
    frag.append(row);
  });
  box.replaceChildren(frag);
  const s = flat.findIndex(r => key(r) === selPath);
  if (s >= 0) $('tree').setAttribute('aria-activedescendant', 'tr-r' + s);
  const empty = $('empty');
  empty.hidden = !(query && flat.length <= 1 && !matches(root.name));
  if (!empty.hidden) empty.textContent = 'Nothing matches "' + query + '".';
}

function stats(top) {
  let f = 0, d = 0;
  (function walk(n) { for (const k of n.kids.values()) { if (k.dir) { d++; walk(k); } else f++; } })(top);
  return [d, f];
}

function render(obj) {
  data = obj || {};
  root = build(data.entries);
  if (!expanded) expanded = defaults(root);
  expanded.add('');
  const [d, f] = stats(root);
  const t = new Date(data.updated);
  const when = data.updated && !isNaN(t) ? t.toLocaleString(undefined, {dateStyle: 'medium', timeStyle: 'short'}) : (data.updated ? String(data.updated) : 'unknown');
  $('stat').replaceChildren('Updated ', Object.assign(document.createElement('b'), {textContent: when}),
    ' \u00b7 ' + d.toLocaleString() + ' folder' + (d === 1 ? '' : 's') + ', ' + f.toLocaleString() + ' file' + (f === 1 ? '' : 's'));
  $('empty').hidden = true;
  draw();
}

function showEmpty(text) { root = null; draw(); const e = $('empty'); e.hidden = false; e.textContent = text; }
function note(text, cls) { const m = $('msg'); m.hidden = !text; m.textContent = text || ''; m.className = 'tr-msg ' + (cls || ''); }

// ---------- interaction ----------
function toggle(path, open) {
  if (open === undefined) open = !expanded.has(path);
  if (path === '' && !open) return;
  open ? expanded.add(path) : expanded.delete(path);
  save(); draw();
}
function select(i) {
  if (i < 0 || i >= flat.length) return;
  selPath = key(flat[i]); draw();
  const el = $('r' + i); if (el) el.scrollIntoView({block: 'nearest'});
}
$('rows').addEventListener('click', e => {
  const row = e.target.closest('.tr-row'); if (!row) return;
  const r = flat[+row.dataset.i];
  if (!r) return;
  selPath = key(r);
  if (r.node && r.node.dir) toggle(r.node.path, !r.open); else draw();
  $('tree').focus({preventScroll: true});
});
$('tree').addEventListener('keydown', e => {
  if (!flat.length) return;
  let i = flat.findIndex(r => key(r) === selPath); if (i < 0) i = 0;
  const r = flat[i], dir = r.node && r.node.dir;
  const parentIdx = () => flat.findIndex(x => x.node && x.node.path === r.parent);
  switch (e.key) {
    case 'ArrowDown': select(i + 1); break;
    case 'ArrowUp': select(i - 1); break;
    case 'Home': select(0); break;
    case 'End': select(flat.length - 1); break;
    case 'ArrowRight': if (dir && !r.open) toggle(r.node.path, true); else if (dir) select(i + 1); break;
    case 'ArrowLeft': if (dir && r.open && r.node.path !== '') toggle(r.node.path, false); else if (r.parent !== null) select(parentIdx()); break;
    case 'Enter': case ' ': if (dir) toggle(r.node.path, !r.open); break;
    default: return;
  }
  e.preventDefault();
});
$('expand').addEventListener('click', () => {
  if (!root) return;
  (function walk(n) { if (n.dir) { expanded.add(n.path); n.kids.forEach(walk); } })(root);
  save(); draw();
});
$('collapse').addEventListener('click', () => { expanded = new Set(['']); selPath = ''; save(); draw(); });
$('q').addEventListener('input', e => { query = e.target.value.trim().toLowerCase(); draw(); });
$('q').addEventListener('keydown', e => {
  if (e.key === 'ArrowDown' || e.key === 'Enter') { e.preventDefault(); $('tree').focus(); }
  if (e.key === 'Escape') { e.target.value = ''; query = ''; draw(); }
});

// ---------- data ----------
const CANT = "Can't be reached here. Open this page on claude.ai while signed in.";
(async () => {
  let db = null;
  try { db = window.HUB && window.HUB.db ? await window.HUB.db : null; } catch (e) { db = null; }
  if (!db) { if (!root) showEmpty(CANT); return; }
  let timer = setTimeout(() => { timer = null; note('The list may be out of date or can\u2019t be reached yet', 'tr-warn'); }, 10000);
  db.doc('tree/current').onSnapshot(snap => {
    if (!snap.metadata || !snap.metadata.fromCache) { if (timer) clearTimeout(timer); timer = null; note(''); }
    if (!snap.exists) showEmpty('No file list stored yet. It appears here once the PC session sends one.');
    else render(snap.data());
  }, err => {
    if (timer) clearTimeout(timer); timer = null;
    note('Couldn\u2019t load the file list (' + (err && err.code ? err.code : 'unknown') + ')', 'tr-err');
    if (!root) showEmpty('No file list to show.');
  });
})().catch(() => { if (!root) showEmpty(CANT); });
}
}
