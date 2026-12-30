// Prüfplan Teil 3. node wahrheit.mjs <Ordner ESPN-JSON> <Ordner CSV>
import fs from 'fs'; import path from 'path';
const hier = path.dirname(new URL(import.meta.url).pathname), [q, c] = process.argv.slice(2); globalThis.window = globalThis;
for (const f of ['daten', 'kern', 'momente']) (0, eval)(fs.readFileSync(`${hier}/../shared/${f}.js`, 'utf8'));
const K = Kern, norm = s => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, ''), teile = s => s.toLowerCase().normalize('NFD').replace(/[^a-z ]/g, '').split(' ').sort().join('');
const TUR = { 'Australian Open': ['d-atp-20260126', /^australian open$/i], 'French Open': ['d-atp-20260601', /^(roland garros|french open)$/i], 'US Open': ['us', /^us open$/i] };
let gleich = 0, fehlt = 0; const ab = [];
for (const [n, [datei, re]] of Object.entries(TUR)) {
  const sp = K.lies([JSON.parse(fs.readFileSync(`${q}/${datei}.json`))]).filter(m => m.st === 'aus');
  for (const tour of ['atp', 'wta']) {
    const z = fs.readFileSync(`${c}/${tour}_matches_2026.csv`, 'utf8').trim().split('\n').slice(1).map(l => l.split(',')).filter(l => re.test(l[0]));
    const idx = new Map(z.map(l => [teile(l[6]) + '|' + teile(l[7]), l[8]]));
    for (const m of sp.filter(x => x.tour === tour)) {
      const s = K.sieger(m), k = teile(m.p[s].n) + '|' + teile(m.p[1 - s].n), r = idx.get(k); if (r == null) { fehlt++; continue; }
      const wir = K.satzText(m, s).replace(/:/g, '-').replace(/,/g, ''), die = r.replace(/\(\d+\)/g, '').replace(/ (RET|W\/O|DEF).*$/i, '').replace(/^(W\/O|RET).*/i, '').trim();
      wir === die ? gleich++ : ab.push(`${n} ${m.p[s].n} – ${m.p[1 - s].n}: Quelle 1 ${wir || '-'} / Quelle 2 ${r}`);
    }
  }
}
console.log(`Ergebnisse: ${gleich} gleich, ${ab.length} abweichend, ${fehlt} ohne Gegenstück (andere Schreibweise des Namens)`); ab.slice(0, 12).forEach(x => console.log('  ' + x));
// Zeiten: UTC → deutsche Zeit, um beide Umstellungen (28.3. und 31.10.2027)
const T = [['2027-01-31T08:30Z', '9:30'], ['2027-03-28T00:59Z', '1:59'], ['2027-03-28T01:00Z', '3:00'], ['2027-03-28T10:00Z', '12:00'], ['2027-07-11T13:00Z', '15:00'], ['2027-10-31T00:30Z', '2:30'], ['2027-10-31T01:30Z', '2:30'], ['2027-10-31T12:00Z', '13:00'], ['2026-06-07T13:25Z', '15:25'], ['2026-01-27T02:45Z', '3:45']];
console.log('Zeiten:', T.filter(([a, b]) => K.uhr(Date.parse(a)) === b).length, 'von', T.length);
const now = Date.parse('2026-01-26T20:00+01:00'), W = [['2026-01-26T21:00+01:00', 'heute Abend um 21:00 Uhr'], ['2026-01-27T00:30+01:00', 'heute Nacht um 0:30 Uhr'], ['2026-01-27T05:59+01:00', 'heute Nacht um 5:59 Uhr'], ['2026-01-27T06:00+01:00', 'morgen früh um 6:00 Uhr'], ['2026-01-28T03:00+01:00', 'in der Nacht auf Mittwoch um 3:00 Uhr'], ['2026-01-26T04:00+01:00', 'letzte Nacht um 4:00 Uhr'], ['2026-01-31T09:30+01:00', 'am Samstag um 9:30 Uhr'], ['2026-02-14T15:00+01:00', 'am 14. Februar um 15:00 Uhr']];
for (const [a, b] of W) if (K.wann(Date.parse(a), now) !== b) console.log('  Satz falsch:', a, K.wann(Date.parse(a), now), 'erwartet', b);
// Kalender: Wochentage und Reihenfolge
const D = Daten.SAISON; console.log('Turniere:', D.length, 'Reihenfolge ok:', D.every((s, i) => !i || D[i - 1].von <= s.von), 'Dauer ok:', D.every(s => s.bis > s.von), 'Slam-Finale sonntags:', D.filter(s => s.slam).every(s => K.wochentag(s.bis) === 'Sonntag'));
// Nachgestellte Momente gegen die Originalantwort
const o = new Map([...K.lies([JSON.parse(fs.readFileSync(`${q}/d-atp-20260126.json`)), JSON.parse(fs.readFileSync(`${q}/d-atp-20260601.json`))])].map(m => [m.id, m])); let g = 0, f = 0;
for (const k of ['abend', 'morgen', 'finale']) for (const m of Momente[k].spiele) { const x = o.get(m.id); x && x.t === m.t && m.p.every((p, i) => p.n === x.p[i].n && p.s.every((s, j) => String(s) === String(x.p[i].s[j]))) ? g++ : f++; }
console.log(`Momente: ${g} Spiele stimmen, ${f} nicht`);
