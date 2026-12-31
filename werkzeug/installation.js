// Installieren, ohne Netz starten, Umstieg von der alten App, spätere Fassungen. Aufruf: ALT=<Ordner mit der alten App> node installation.js
const { chromium } = require('playwright'), http = require('http'), fs = require('fs'), path = require('path'), os = require('os');
const NEU = path.join(__dirname, '..'), ALT = process.env.ALT, ART = { html: 'text/html', js: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', png: 'image/png', webp: 'image/webp', woff2: 'font/woff2', svg: 'image/svg+xml' };
let ordner = NEU, frist = 600, tot = false, kaputt = ''; const fehler = [], ok = [], pruef = (n, b, i = '') => (b ? ok : fehler).push(n + (b ? '' : ` ${i}`));
const server = http.createServer((q, r) => {
  if (tot) return q.socket.destroy();
  let f = decodeURIComponent(q.url.split('?')[0]); if (f.endsWith('/')) f += 'index.html';
  f = path.join(ordner, path.normalize(f).replace(/^\/tennis/, ''));
  if (!fs.existsSync(f) || (kaputt && f.endsWith(kaputt))) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'content-type': ART[f.split('.').pop()] || 'text/plain', 'cache-control': `max-age=${frist}` }); r.end(fs.readFileSync(f)); // wie bei GitHub Pages
});
const warte = async (p, f) => { for (let i = 0; i < 200; i++) { if (await p.evaluate(f).catch(() => 0)) return; await p.waitForTimeout(100); } throw new Error('vergeblich gewartet auf ' + f); }; // waitForFunction wartet nicht auf Versprechen
const bereit = p => warte(p, async () => { const r = await navigator.serviceWorker.getRegistration(); return r && r.active && r.active.state === 'activated' && !r.installing && !r.waiting && navigator.serviceWorker.controller; });
const lager = p => p.evaluate(() => caches.keys());
(async () => {
  await new Promise(r => server.listen(0, r)); const U = `http://localhost:${server.address().port}/tennis/`, b = await chromium.launch({ args: ['--host-resolver-rules=MAP *.espn.com 127.0.0.1:9, MAP fonts.g* 127.0.0.1:9', '--no-proxy-server'] });
  const neu = async () => { const c = await b.newContext({ viewport: { width: 390, height: 844 } }), p = await c.newPage(); p.log = []; p.on('pageerror', e => p.log.push(e.message)); return p; };
  { // Frisch installiert, danach ohne Netz
    const p = await neu(); await p.goto(U); await bereit(p); tot = true;
    for (const u of ['', 'index.html', 'index.html?quelle=x']) { await p.goto(U + u); await p.waitForSelector('h1'); pruef(`Start ohne Netz: /${u}`, /Rangliste/.test(await p.innerText('body'))); }
    await p.click('[data-act=tab][data-id=jahr]'); await p.waitForTimeout(600);
    const bild = await p.evaluate(async () => { const u = [...performance.getEntriesByType('resource')].map(x => x.name).filter(x => /webp|woff2/.test(x)); return (await Promise.all(u.map(x => fetch(x).then(r => r.ok, () => false)))).every(Boolean) && u.length; });
    pruef('Bilder und Schrift ohne Netz da', bild > 1, bild); pruef('ohne Absturz', !p.log.length, p.log.join()); tot = false; await p.context().close();
  }
  if (ALT) for (const spaet of [true, false]) { // Alte App auf dem Handy, dann geht die neue live. Innerhalb von 10 Minuten hält der Browser noch die alte Startseite.
    ordner = ALT; frist = spaet ? 0 : 600; const p = await neu(); await p.goto(U); await p.waitForTimeout(500); await p.reload(); await bereit(p); const vorher = await lager(p);
    await p.evaluate(() => localStorage.setItem('aufschlag.settings', JSON.stringify({ fontScale: 1.16, theme: 'dark', featured: ['alcaraz', 'sinner', 'fonseca', 'mensik', 'andreeva', 'lys', 'shelton', 'q1', 'q2'], trackedMeta: { q1: { name: 'Tatjana Maria' }, q2: { name: 'Gibt Es Nicht' } } })));
    ordner = NEU; frist = 600; await p.goto(U + 'index.html');
    if (!spaet) { await warte(p, async () => (await caches.keys()).every(k => /2027/.test(k))); await bereit(p); await p.waitForTimeout(500); await p.goto(U + 'index.html'); }
    await p.waitForSelector('h1', { timeout: 8000 }); pruef(`Umstieg: neue App beim ${spaet ? 'ersten' : 'zweiten'} Öffnen`, await p.evaluate(() => !!window.App), vorher.join()); await warte(p, async () => (await caches.keys()).every(k => /2027/.test(k))); await bereit(p);
    const z = await p.evaluate(() => App.z); pruef('Umstieg: Schriftgröße übernommen', z.schrift === 2);
    pruef('Umstieg: selbst gewählte Spieler übernommen, voreingestellte nicht', z.lieblinge.map(l => l[1]).join() === 'Alexander Zverev,Eva Lys,Ben Shelton,Tatjana Maria' || z.lieblinge.map(l => l[1]).join() === 'Alexander Zverev,Eva Lys,Ben Shelton', z.lieblinge.join());
    tot = true; await p.goto(U + 'index.html'); await p.waitForSelector('h1'); pruef('Umstieg: danach ohne Netz', await p.evaluate(() => !!window.App)); pruef('Umstieg: alter Speicher weg', !(await lager(p)).some(k => vorher.includes(k)), (await lager(p)).join()); pruef('Umstieg: ohne Absturz', !p.log.length, p.log.join()); tot = false; await p.context().close();
  }
  { // Spätere Fassung
    const t = fs.mkdtempSync(path.join(os.tmpdir(), 'aufschlag-')); for (const f of ['index.html', 'manifest.webmanifest', 'sw.js', 'icons', 'app']) fs.cpSync(path.join(NEU, f), path.join(t, f), { recursive: true });
    ordner = t; frist = 0; const p = await neu(); await p.goto(U); await bereit(p); const v1 = (await lager(p)).join();
    const setze = (n, x) => { fs.writeFileSync(path.join(t, 'app/daten.js'), fs.readFileSync(path.join(NEU, 'app/daten.js'), 'utf8') + `;window.PROBE=${n};`); fs.writeFileSync(path.join(t, 'sw.js'), fs.readFileSync(path.join(NEU, 'sw.js'), 'utf8').replace(/aufschlag-2027-\w+/, 'aufschlag-2027-' + x)); };
    setze(1, 'kaputt'); kaputt = 'zeichen.js'; await p.reload(); await p.waitForTimeout(1200); await p.reload(); await p.waitForSelector('h1');
    pruef('Unvollständige Fassung: alte läuft weiter', await p.evaluate(() => window.PROBE === undefined && !!window.App));
    kaputt = ''; setze(2, 'zwei'); await p.reload(); await warte(p, async () => (await caches.keys()).join() === 'aufschlag-2027-zwei'); pruef('Neue Fassung: Wechsel nicht mitten im Lesen', await p.evaluate(() => window.PROBE === undefined));
    await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))).catch(() => 0); await warte(p, () => window.PROBE === 2); pruef('Neue Fassung: da beim nächsten Öffnen', true); pruef('Neue Fassung: vorher andere', v1 !== 'aufschlag-2027-zwei');
    await p.context().close(); ordner = NEU; fs.rmSync(t, { recursive: true });
  }
  { // Angaben zum Installieren
    const p = await neu(), m = JSON.parse(fs.readFileSync(path.join(NEU, 'manifest.webmanifest'), 'utf8')); await p.goto(U);
    const g = await p.evaluate(l => Promise.all(l.map(i => new Promise(r => { const x = new Image(); x.onload = () => r(`${x.naturalWidth}x${x.naturalHeight}` === i.sizes); x.onerror = () => r(false); x.src = i.src; }))), m.icons); pruef('Symbole vorhanden und richtig groß', g.every(Boolean));
    const c = await p.context().newCDPSession(p), e = await c.send('Page.getInstallabilityErrors').catch(() => null); const l = e ? e.installabilityErrors.map(x => x.errorId).filter(x => x !== 'in-incognito') : ['?']; pruef('Chrome: installierbar', !l.length, l.join());
    pruef('iPhone: Titel, Symbol, Vollbild', await p.evaluate(() => ['meta[name=apple-mobile-web-app-title]', 'link[rel=apple-touch-icon]', 'meta[name=apple-mobile-web-app-capable]'].every(s => document.querySelector(s)))); await p.context().close();
  }
  await b.close(); server.close(); server.closeAllConnections(); console.log(`installation: ${ok.length} bestanden, ${fehler.length} offen`); fehler.forEach(x => console.log('  ✗ ' + x));
})().catch(e => { console.log('abgebrochen: ' + e.message + '\nbis dahin offen: ' + fehler.join(' | ') + '\nok: ' + ok.join(' | ')); process.exit(1); });
