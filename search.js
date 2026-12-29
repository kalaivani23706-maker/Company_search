// Pure search logic: no page code here, so it can be tested with Node.
const LEGAL = new Set(['private','limited','llp','opc','the']);
const ALIAS = { pvt:'private', ltd:'limited', '&':'and' };

const words = s => (s || '').toLowerCase().replace(/&/g,' and ').replace(/[^a-z0-9]+/g,' ')
  .trim().split(' ').filter(Boolean).map(w => ALIAS[w] || w);
const core = s => { const w = words(s), c = w.filter(x => !LEGAL.has(x)); return c.length ? c : w; };

// Edit distance; two swapped letters count as one mistake.
function distance(a, b) {
  const d = [...Array(a.length + 1)].map((_, i) => [i]);
  for (let j = 1; j <= b.length; j++) d[0][j] = j;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (a[i-1] !== b[j-1]));
      if (i > 1 && j > 1 && a[i-1] === b[j-2] && a[i-2] === b[j-1])
        d[i][j] = Math.min(d[i][j], d[i-2][j-2] + 1);
    }
  return d[a.length][b.length];
}

// How well one typed word matches one name word, from 0 to 1.
function wordScore(q, w) {
  if (q === w) return 1;
  if (w.startsWith(q)) return 0.9;
  if (q.length < 4) return 0;
  if (w.includes(q)) return 0.75;
  const allowed = q.length < 7 ? 1 : 2;
  const d = Math.min(distance(q, w), distance(q, w.slice(0, q.length)) + 0.5);
  return d <= allowed ? 0.8 - d * 0.15 : 0;
}

function nameScore(query, name) {
  const q = core(query), n = core(name);
  if (!q.length || !n.length) return 0;
  if (n.join('').startsWith(q.join(''))) return q.join('') === n.join('') ? 1 : 0.95;
  let total = 0;
  for (const t of q) {
    const best = Math.max(...n.map(w => wordScore(t, w)));
    if (!best) return 0;               // every typed word must match something
    total += best;
  }
  // Slightly prefer names without extra words.
  return total / q.length * 0.9 - Math.max(0, n.length - q.length) * 0.01;
}

function numberScore(query, number) {
  const q = query.replace(/[^a-z0-9]/gi,'').toUpperCase();
  if (q.length < 4 || !/\d/.test(q)) return 0;
  if (number.includes(q)) return q === number ? 1.1 : 0.9;
  return q.length >= 18 && distance(q, number) <= 2 ? 0.7 : 0;
}

function search(companies, query) {
  if (!query.trim()) return [];
  return companies.map(c => {
    const byNumber = numberScore(query, c.company_number);
    const byName = nameScore(query, c.name);
    const byOld = c.old_name ? nameScore(query, c.old_name) * 0.97 : 0;
    const score = Math.max(byNumber, byName, byOld);
    const via = score === byNumber ? 'number' : byOld > byName ? 'old' : 'name';
    return { company: c, score, via };
  }).filter(r => r.score > 0)
    .sort((a, b) => b.score - a.score
      || (b.company.status === 'Active') - (a.company.status === 'Active')
      || a.company.name.localeCompare(b.company.name));
}

function parseCSV(text) {
  const rows = []; let row = [], cell = '', quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"' && text[i+1] === '"') { cell += '"'; i++; }
      else if (ch === '"') quoted = false; else cell += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ',') { row.push(cell); cell = ''; }
    else if (ch === '\n') { row.push(cell); rows.push(row); row = []; cell = ''; }
    else if (ch !== '\r') cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  const [head, ...body] = rows;
  return body.map(r => Object.fromEntries(head.map((h, i) => [h.replace(/^\uFEFF/,''), r[i] || ''])));
}

if (typeof module !== 'undefined') module.exports = { search, parseCSV };
