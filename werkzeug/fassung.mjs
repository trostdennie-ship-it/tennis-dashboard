// Vor jeder Veröffentlichung: node werkzeug/fassung.mjs
// Trägt alle App-Dateien und eine Prüfsumme in sw.js ein. Mit --pruefen wird nur verglichen.
import fs from 'fs'; import path from 'path'; import { createHash } from 'crypto'; import { fileURLToPath } from 'url';
const wurzel = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), lauf = d => fs.readdirSync(path.join(wurzel, d), { withFileTypes: true }).flatMap(e => e.isDirectory() ? lauf(`${d}/${e.name}`) : `${d}/${e.name}`);
// Cloudflare leitet /index.html auf / um, und umgeleitete Antworten darf sw.js nicht als Startseite ausliefern. Deshalb steht dort './'.
const dateien = ['index.html', 'manifest.webmanifest', ...lauf('icons'), ...lauf('app').filter(f => !f.endsWith('.txt'))].sort();
const h = createHash('sha256'); for (const f of dateien) h.update(f).update(fs.readFileSync(path.join(wurzel, f)));
const alt = fs.readFileSync(path.join(wurzel, 'sw.js'), 'utf8');
const neu = alt.replace(/const FASSUNG = .*;/, `const FASSUNG = 'aufschlag-2027-${h.digest('hex').slice(0, 10)}';`).replace(/const DATEIEN = \[[\s\S]*?\];/, `const DATEIEN = [\n${dateien.map(f => `  './${f === 'index.html' ? '' : f}',`).join('\n')}\n];`);
if (process.argv.includes('--pruefen')) { console.log(alt === neu ? 'sw.js passt zu den Dateien' : 'sw.js ist veraltet: node werkzeug/fassung.mjs'); process.exit(alt === neu ? 0 : 1); }
fs.writeFileSync(path.join(wurzel, 'sw.js'), neu); console.log(neu.match(/aufschlag-2027-\w+/)[0], dateien.length, 'Dateien');
