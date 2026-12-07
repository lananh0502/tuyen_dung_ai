const fs = require('fs');
const f = process.argv[2];
let s = fs.readFileSync(f, 'utf8');
const rep = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'))
  .map(x => x.map(t => t.split('~n').join('\\n')));
for (const [a, b] of rep) {
  if (!s.includes(a)) { console.error('MISSING', a); process.exit(1); }
  s = s.split(a).join(b);
}
fs.writeFileSync(f, s);
