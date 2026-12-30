// Baut shared/momente.js aus gespeicherten Antworten der Quelle.
// Aufruf: node momente.mjs <Ordner mit JSON>. Spiele nach dem gewählten Zeitpunkt werden auf „noch nicht gespielt“ gesetzt.
import fs from 'fs';
import path from 'path';
const hier = path.dirname(new URL(import.meta.url).pathname), q = process.argv[2];
for (const f of ['daten', 'kern']) (0, eval)(fs.readFileSync(`${hier}/../shared/${f}.js`, 'utf8'));
const K = globalThis.Kern, j = f => JSON.parse(fs.readFileSync(path.join(q, f), 'utf8'));
const rang = { atp: K.liesRang(j('atp-rankings.json')), wta: K.liesRang(j('wta-rankings.json')) };
function moment(name, iso, dateien, laeuft = {}) {
  const jetzt = Date.parse(iso), l = K.lies(dateien.map(j)).filter(m => m.t > jetzt - 60 * K.STD && m.t < jetzt + 48 * K.STD);
  for (const m of l) {
    const n = laeuft[m.id];
    if (n) { m.st = 'live'; m.ende = ''; m.p.forEach(p => { p.sieg = false; p.s = p.s.slice(0, n); }); }
    else if (m.t > jetzt) { m.st = 'vor'; m.ende = ''; m.p.forEach(p => { p.sieg = false; p.s = []; }); }
  }
  return { name, jetzt, spiele: l };
}
const paris = K.lies([j('d-atp-20260601.json')]).find(m => m.runde === 'Finale' && m.tour === 'atp');
const M = {
  jetzt: { name: 'Heute', stand: Date.parse('2026-12-30T21:10:00Z'), spiele: K.lies([j('atp-scoreboard.json'), j('wta-scoreboard.json')]).filter(m => Math.abs(m.t - Date.parse('2026-12-30T21:00Z')) < 72 * K.STD) },
  abend: moment('Abend vor dem Spiel', '2026-01-26T20:00:00+01:00', ['d-atp-20260126.json']),
  morgen: moment('Morgen nach dem Spiel', '2026-01-27T08:00:00+01:00', ['d-atp-20260126.json']),
  finale: moment('Mitten im Finale', '2026-06-07T17:25:00+02:00', ['d-atp-20260601.json'], { [paris.id]: 3 }),
};
fs.writeFileSync(`${hier}/../shared/momente.js`, '/* Erzeugt von werkzeug/momente.mjs. Echte Spiele und Ergebnisse. */\nwindow.Momente = ' + JSON.stringify({ rang, ...M }) + ';\n');
for (const [k, m] of Object.entries(M)) console.log(k, m.spiele.length, m.spiele.filter(x => x.st === 'live').length);
