// Prüfplan Teil 1, 2 und 4. Aufruf: AXE=<axe.min.js> node pruefung.js [aufgaben|bedienung|stoerung]
const { chromium } = require('playwright'), fs = require('fs');
const [, , TEIL = 'alle'] = process.argv, BASIS = process.env.BASIS || 'http://localhost:8011', URLB = `${BASIS}/index.html`;
const axe = fs.readFileSync(process.env.AXE, 'utf8'), HEIM = 'heute';
const fehler = [], ok = []; const pruef = (n, b, info = '') => (b ? ok : fehler).push(n + (info ? ` (${info})` : ''));
const klick = (p, act, id) => p.locator(`[data-act="${act}"]${id != null ? `[data-id="${id}"]` : ''}`).first().click();
async function seite(b, hash, opt = {}) {
  const c = await b.newContext({ viewport: { width: 390, height: 844 }, timezoneId: 'America/New_York', serviceWorkers: 'block', ...opt }), p = await c.newPage(); p.setDefaultTimeout(12000);
  p.log = []; p.on('console', x => x.type() === 'error' && !/ERR_FAILED|Failed to load resource/.test(x.text()) && p.log.push(x.text())); p.on('pageerror', e => p.log.push(e.message));
  if (opt.vor) await opt.vor(p);
  await p.goto(URLB + hash); await p.waitForSelector('h1'); await p.waitForTimeout(opt.warte || 150); return p;
}
const text = async p => (await p.innerText('main')).replace(/\u00a0/g, ' ');

async function aufgaben(b) {
  let p = await seite(b, '#m=abend');
  pruef('K1 Zeit auf der Startseite, 0 Tipps', /3:45 Uhr/.test(await text(p)) && /Zverev/.test(await p.innerText('h1')));
  pruef('K2 Sender auf der Startseite, 0 Tipps', /Eurosport 1/.test(await text(p)));
  const [dl] = await Promise.all([p.waitForEvent('download'), klick(p, 'kalender', '168602')]); pruef('K3 Seite nennt den offenen Schritt und die Weckzeit', /Noch ein Schritt[\s\S]*3:30.Uhr/.test(await p.innerText('main'))); const ics = fs.readFileSync(await dl.path(), 'utf8');
  pruef('K3 Erinnerung nach 1 Tipp, richtige Zeit', /DTSTART:20260127T024500Z/.test(ics) && /TRIGGER:-PT15M/.test(ics));
  p = await seite(b, '#m=morgen'); const vor = await p.evaluate(() => document.body.innerText + document.querySelector('#app').innerHTML);
  pruef('K4 vorher kein Ergebnis im Quelltext', !/3:1|Zverev hat (gew|verl)|weiter, Tien/.test(vor.replace(/<svg.*?<\/svg>/gs, '')));
  await klick(p, 'zeige', '168602'); pruef('K4 Ergebnis nach 1 Tipp', /3:1 gewonnen/.test(await text(p)));
  p = await seite(b, '#m=jetzt');
  pruef('K5 Platz 176 auf der Startseite, 0 Tipps', /Eva Lys[\s\S]*176/.test(await text(p)));
  await klick(p, 'tab', 'rang'); await p.fill('#suche', 'lys'); pruef('K5 Suche über alle, auch wenn Herren gewählt sind', /Lys/.test(await text(p)));
  await p.fill('#suche', 'zwerew'); pruef('Suche verzeiht Tippfehler (zwerew)', /Zverev/.test(await text(p))); await klick(p, 'tab', 'jahr'); pruef('K6 Wimbledon nach 1 Tipp', /Wimbledon/.test(await text(p)) && /Prime Video/.test(await text(p)));
  p = await seite(b, '#m=finale'); await klick(p, 'spiel', '175668'); await klick(p, 'zurueck'); pruef('Zurück führt zur Startseite', /Zverev/.test(await p.innerText('h1')));
  await klick(p, 'einstellungen'); await klick(p, 'woerter'); await p.getByText('Tie-Break', { exact: true }).click(); pruef('K7 Tie-Break über Einstellungen, 3 Tipps', /6:6/.test(await text(p)), 'Hauptweg über das Spiel wird unten gemessen');
  p = await seite(b, '#m=morgen'); await klick(p, 'zeige', '168602'); await klick(p, 'spiel', '168602'); await p.locator('summary', { hasText: 'Tie-Break' }).click(); pruef('K7 Tie-Break im Spiel, 2 Tipps', /kurze Verlängerung/.test(await text(p)));
}

async function messen(p, n) {
  await p.evaluate(() => Promise.race([Promise.all(document.getAnimations().filter(a => a.effect.getTiming().iterations !== Infinity).map(a => a.finished.catch(() => 0))), new Promise(r => setTimeout(r, 1500))])); // erst messen, wenn alles steht
  const r = await p.evaluate(() => {
    const o = { klein: [], tipp: [], quer: document.documentElement.scrollWidth - innerWidth, ab: [] }, sicht = e => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); return r.width > 1 && r.height > 1 && s.visibility !== 'hidden' && !e.closest('.nur-ton'); };
    for (const e of document.querySelectorAll('button,summary,input,a')) if (sicht(e) && e.id !== 'suche') { const r = e.getBoundingClientRect(); if (r.width < 47.5 || r.height < 47.5) o.tipp.push(`${e.innerText || e.id} ${r.width | 0}x${r.height | 0}`); }
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT); let t;
    while (t = w.nextNode()) { const e = t.parentElement; if (!t.data.trim() || !sicht(e) || e.closest('script,style,svg')) continue; const f = parseFloat(getComputedStyle(e).fontSize); if (f < 15) o.klein.push(`${t.data.trim().slice(0, 20)} ${f}`);
      const g = document.createRange(); g.selectNodeContents(t); const r = g.getBoundingClientRect(); if ((r.right > innerWidth + 1 || r.left < -1)) o.ab.push(`${t.data.trim().slice(0, 24)} ${r.right | 0}`); }
    for (const e of document.querySelectorAll('button,.knopf,.teil,.zeit')) if (sicht(e) && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline') o.ab.push(`in sich: ${e.innerText.slice(0, 24)} ${e.scrollWidth}>${e.clientWidth}`);
    return o;
  });
  pruef(`${n} Tippflächen`, !r.tipp.length, r.tipp.slice(0, 4).join('; ')); pruef(`${n} Schriftgröße`, !r.klein.length, r.klein.slice(0, 3).join('; ')); pruef(`${n} kein Überlauf`, r.quer <= 0 && !r.ab.length, r.quer + ' ' + [...new Set(r.ab)].slice(0, 4).join('; '));
}
async function bedienung(b) {
  const T = ['heute', 'spiele', 'rang', 'jahr'];
  await Promise.all([320, 390, 430, 1440].flatMap(w => [0, 2].map(async s => {
    for (const m of w === 390 ? ['jetzt', 'abend', 'morgen', 'finale'] : ['abend', 'finale']) {
      const p = await seite(b, `#m=${m}&s=${s}`, { viewport: { width: w, height: 844 } }), n = `${w}px Schrift ${s} ${m}`;
      for (const t of T) { await klick(p, 'tab', t); await p.waitForTimeout(250); await messen(p, `${n} ${t}`);
        if (w === 390 && s === 0) { await p.evaluate(axe); const a = await p.evaluate(() => axe.run(document, { runOnly: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] })); pruef(`${n} ${t} axe`, !a.violations.length, a.violations.map(v => `${v.id}: ${v.nodes.slice(0, 2).map(x => x.target + ' ' + (x.any[0] ? x.any[0].message : '')).join(' | ')}`).join('; ')); } }
      await klick(p, 'tab', T[0]);
      if (await p.locator('[data-act=spiel]').count()) { await klick(p, 'spiel'); await p.waitForTimeout(550); await messen(p, `${n} Spiel`); await klick(p, 'spieler'); await p.waitForTimeout(550); await messen(p, `${n} Spieler`); await klick(p, 'zurueck'); }
      await klick(p, 'einstellungen'); await p.waitForTimeout(550); await messen(p, `${n} Einstellungen`); await klick(p, 'woerter'); await p.waitForTimeout(550); await messen(p, `${n} Wörter`);
      pruef(`${n} Konsole`, !p.log.length, p.log.slice(0, 2).join('; ')); await p.context().close();
    }
  })));
  const p = await seite(b, '#m=abend', { reducedMotion: 'reduce' }); let i = 0, erreicht = new Set();
  for (; i < 40; i++) { await p.keyboard.press('Tab'); const f = await p.evaluate(() => { const e = document.activeElement; return e.dataset.act ? e.dataset.act + (e.dataset.id || '') + '|' + getComputedStyle(e).outlineStyle : ''; }); if (f) erreicht.add(f); }
  pruef('Tastatur erreicht Hauptknöpfe mit sichtbarem Fokus', [...erreicht].some(x => /^(merken|kalender)/.test(x)) && [...erreicht].some(x => /^tabjahr/.test(x)) && [...erreicht].every(x => /solid/.test(x)));
}

const roh = (o = {}) => ({ events: [{ id: '1', name: o.turnier || 'Australian Open', groupings: [{ grouping: { slug: 'mens-singles' }, competitions: (o.spiele || []).map((s, i) => ({ id: String(i + 1), date: s.t, timeValid: s.offen ? false : true, status: { type: { name: s.st || 'STATUS_SCHEDULED', state: s.state || 'pre' } }, round: { displayName: s.runde || 'Quarterfinal' }, competitors: [0, 1].map(k => ({ id: s.ids ? s.ids[k] : '9' + k, order: k + 1, winner: s.sieg === k, linescores: (s.s || []).map(x => ({ value: x[k] })), athlete: { displayName: s.n[k], flag: { alt: 'Germany' } } })) })) }] }] });
async function stoerung(b) {
  // Ein eben beendetes Spiel muss im selben Fernsehtag liegen (ab 6 Uhr), sonst hängt der Test von der Uhrzeit ab.
  const seit6 = ((+new Intl.DateTimeFormat('de-DE', { timeZone: 'Europe/Berlin', hour: 'numeric', hourCycle: 'h23' }).format().replace(/\D/g, '') + 18) % 24) + new Date().getMinutes() / 60, vorhin = -Math.min(3, seit6 / 2);
  const bald = h => new Date(Date.now() + h * 3600e3).toISOString();
  const mit = (antwort, status = 200) => ({ vor: p => p.route('**/site.api.espn.com/**', r => /rankings/.test(r.request().url()) ? r.abort() : antwort === null ? r.abort() : r.fulfill({ status, headers: { 'access-control-allow-origin': '*' }, contentType: 'application/json', body: typeof antwort === 'string' ? antwort : JSON.stringify(antwort) })), warte: 700 });
  const fall = async (n, o, test) => { const p = await seite(b, '', o); const t = await text(p); let g; try { g = await test(t, p); } catch (e) { g = false; } pruef('Störfall: ' + n, g && !p.log.length && t.length > 80, g ? p.log.join() : t.slice(0, 160).replace(/\n/g, ' ')); await p.context().close(); };
  const Z = ['Alexander Zverev', 'Learner Tien'], ids = ['2375', '5'];
  await Promise.all([
    fall('Quelle nicht erreichbar', mit(null), async (t, p) => { const a = /nicht erreichbar/.test(t) && !/spielfrei/.test(t); await klick(p, 'tab', 'rang'); return a && /Zverev/.test(await text(p)); }),
    fall('Quelle liefert Fehlerseite', mit('<html>kaputt', 200), t => /nicht erreichbar/.test(t)),
    fall('Quelle antwortet 500', mit({}, 500), t => /nicht erreichbar/.test(t)),
    fall('Quelle leer', mit({ events: [] }), t => /spielfrei|steht kein Spiel|läuft/.test(t)),
    fall('Auslosung offen (TBD)', mit(roh({ spiele: [{ t: bald(5), n: ['TBD', 'TBD'] }] })), t => !/TBD/.test(t)),
    fall('Uhrzeit offen', mit(roh({ spiele: [{ t: bald(3), n: Z, ids, offen: true }] })), t => /Zverev/.test(t) && !/\d:\d\d Uhr(?!\.?\s*(Neu|$))/.test(t.split('Stand')[0]) ),
    fall('Aufgabe', mit(roh({ spiele: [{ t: bald(vorhin), n: Z, ids: ['7', '8'], st: 'STATUS_RETIRED', state: 'post', sieg: 0, s: [[6, 4], [2, 1]], runde: 'Final' }] })), async (t, p) => { await p.evaluate(() => document.querySelectorAll('details').forEach(d => { d.open = true; })); return /aufgeben|Aufgabe/.test(await text(p)); }),
    fall('Kampflos, Liebling, aufgedeckt', { ...mit(roh({ spiele: [{ t: bald(-3), n: Z, ids, st: 'STATUS_WALKOVER', state: 'post', sieg: 0 }] })) }, async (t, p) => { const zu = !/kampflos/.test(t); await klick(p, 'zeige'); return zu && /kampflos/.test(await text(p)); }),
    fall('Sehr lange Namen', { ...mit(roh({ turnier: 'Internationaux de Strasbourg presented by Sehr Langer Sponsor GmbH', spiele: [{ t: bald(3), n: ['Guiomar Maristany Zuleta De Reales', 'Giovanni Mpetshi Perricard-Auger-Aliassime'], ids }] })), viewport: { width: 320, height: 700 } }, async (t, p) => await p.evaluate(() => document.documentElement.scrollWidth <= innerWidth)),
    fall('Schadtext in Namen', mit(roh({ spiele: [{ t: bald(3), n: ['<img src=x onerror=window.boese=1> X', 'Tien'], ids }] })), async (t, p) => !(await p.evaluate(() => window.boese))),
    fall('Live-Spiel des Lieblings', mit(roh({ spiele: [{ t: bald(-1), n: Z, ids, st: 'STATUS_IN_PROGRESS', state: 'in', s: [[6, 3], [2, 1]] }] })), t => /gerade/.test(t) && /6/.test(t)),
  ]);
  // offline mit gespeichertem Stand
  const p = await seite(b, '', mit(roh({ spiele: [{ t: bald(5), n: Z, ids }] }))); await p.unroute('**/site.api.espn.com/**'); await p.route('**/site.api.espn.com/**', r => r.abort()); await p.reload(); await p.getByText('Keine Verbindung').first().waitFor({ timeout: 10000 }).catch(() => 0); const t = await text(p);
  pruef('Störfall: Netz weg, letzter Stand bleibt und ist gekennzeichnet', /Zverev/.test(t) && /Keine Verbindung/.test(t));
  // Öffnen aus dem Hintergrund, wie auf dem iPhone: Seite wird versteckt, die Uhr läuft weiter, Zeitgeber stehen still.
  const holen = async (n, tut) => {
    const c = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' }), p = await c.newPage(), w = { zahl: 0, art: 'gut', ort: 'Erstes Turnier' };
    await p.clock.install(); await p.route('**/site.api.espn.com/**', r => { if (/rankings/.test(r.request().url())) return r.abort(); w.zahl++; if (w.art === 'haengt') return; if (w.art === 'weg') return r.abort();
      return r.fulfill({ headers: { 'access-control-allow-origin': '*' }, json: roh({ turnier: w.ort, spiele: [{ t: bald(5), n: Z, ids }] }) }); });
    const sicht = weg => p.evaluate(x => { Object.defineProperty(document, 'hidden', { value: x, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); if (!x) dispatchEvent(new Event('focus')); }, weg);
    const weg = async min => { await sicht(true); await p.clock.setSystemTime(Date.now() + min * 60e3); }, da = () => sicht(false), kopf = async () => (await p.innerText('body')).replace(/\u00a0/g, ' '), ruhe = () => p.waitForTimeout(500);
    let g; try { await p.goto(URLB); await ruhe(); g = await tut({ p, w, weg, da, kopf, ruhe }); } catch (e) { g = e.message.slice(0, 200); } pruef('Öffnen: ' + n, g === true, g === true ? '' : String(g)); await c.close();
  };
  await Promise.all([
    holen('nach einer Stunde im Hintergrund neue Daten, genau eine Abfrage', async ({ p, w, weg, da, kopf, ruhe }) => { const v = w.zahl; await weg(60); w.ort = 'Zweites Turnier'; await da(); await ruhe(); const n = w.zahl - v; return (n === 2 && /Zweites Turnier/.test(await kopf())) || `${n} ${(await kopf()).slice(0, 120)}`; }),
    holen('während des Ladens steht „wird aktualisiert“, der alte Plan bleibt', async ({ w, weg, da, kopf, ruhe }) => { await weg(60); w.art = 'haengt'; await da(); await ruhe(); const t = await kopf(); return (/wird aktualisiert/i.test(t) && /Zverev/.test(t) && !/keine Verbindung/i.test(t)) || t.slice(0, 120); }),
    holen('eingefrorene Abfrage blockiert nicht', async ({ p, w, weg, da, kopf, ruhe }) => { await weg(60); w.art = 'haengt'; await da(); await ruhe(); await sichtWeg(p); await p.clock.setSystemTime(Date.now() + 120 * 60e3); w.art = 'gut'; w.ort = 'Zweites Turnier'; await da(); await ruhe(); return /Zweites Turnier/.test(await kopf()) || (await kopf()).slice(0, 120); }),
    holen('Netz beim Aufwachen noch weg: neuer Versuch nach Sekunden', async ({ p, w, weg, da, kopf, ruhe }) => { await weg(60); w.art = 'weg'; await da(); await ruhe(); const t = await kopf(); w.art = 'gut'; w.ort = 'Zweites Turnier'; await p.clock.runFor(2500); await ruhe(); const u = await kopf(); return (!/keine Verbindung/i.test(t) && /Zweites Turnier/.test(u)) || t.slice(0, 80) + ' / ' + u.slice(0, 80); }),
    holen('wieder im Netz: sofort neue Daten', async ({ p, w, weg, da, kopf, ruhe }) => { await weg(60); w.art = 'weg'; await da(); await ruhe(); w.art = 'gut'; w.ort = 'Zweites Turnier'; await p.evaluate(() => dispatchEvent(new Event('online'))); await ruhe(); return /Zweites Turnier/.test(await kopf()) || (await kopf()).slice(0, 120); }),
    holen('Neustart mit spielfreiem gespeichertem Stand ohne falsches „keine Verbindung“', async ({ p, w, kopf, ruhe }) => { await p.evaluate(() => localStorage.setItem('aufschlag.2027.spiele', JSON.stringify({ stand: Date.now() - 36e5, spiele: [] }))); w.art = 'haengt'; await p.reload(); await ruhe(); const t = await kopf(); return (/wird aktualisiert/i.test(t) && !/keine Verbindung/i.test(t)) || t.slice(0, 120); }),
  ]);
}
const sichtWeg = p => p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
(async () => {
  const b = await chromium.launch(), f = { aufgaben, bedienung, stoerung };
  await Promise.all(Object.keys(f).filter(k => TEIL === 'alle' || TEIL === k).map(k => f[k](b).catch(e => fehler.push(`${k} abgebrochen: ${e.message.slice(0, 300)}`))));
  await b.close(); console.log(`${TEIL}: ${ok.length} bestanden, ${fehler.length} offen`); fehler.forEach(x => console.log('  ✗ ' + x)); if (process.env.ALLES) ok.forEach(x => console.log('  ✓ ' + x));
})();
