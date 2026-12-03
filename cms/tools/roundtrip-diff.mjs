// Compares the data folder with _seed (parsed JSON, so formatting does not matter). Usage: node tools/roundtrip-diff.mjs [dataDir]
import fs from 'node:fs';
const data = process.argv[2] || '.devdata', seed = 'public/_seed';
const flat = (v, p, o) => { if (v && typeof v === 'object') { if (Array.isArray(v) && !v.length) o[p] = '[]'; for (const k in v) flat(v[k], p + '.' + k, o); } else o[p] = typeof v + ':' + JSON.stringify(v); return o; };
const files = ['site.json', 'ui.json', ...fs.readdirSync(seed + '/pages').map(f => 'pages/' + f), ...fs.readdirSync(seed + '/projects').map(f => 'projects/' + f)];
let total = 0;
for (const f of files) {
  const a = flat(JSON.parse(fs.readFileSync(`${seed}/${f}`)), '', {}), b = flat(JSON.parse(fs.readFileSync(`${data}/${f}`)), '', {});
  const d = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter(k => a[k] !== b[k] && !/last_modified/.test(k));
  if (d.length) { console.log('==', f, d.length); d.slice(0, 5).forEach(k => console.log('  ', k, (a[k] || '-').slice(0, 80), '=>', (b[k] || '-').slice(0, 80))); }
  total += d.length;
}
console.log(total ? `DIFFS: ${total}` : 'IDENTICAL to seed');
