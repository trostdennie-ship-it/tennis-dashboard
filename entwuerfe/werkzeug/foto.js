// node foto.js <a|b> <moment> <breite> <schritte,...> <ausgabe>  Schritt: act oder act:id
const { chromium } = require('playwright');
(async () => {
  const [, , d, m, w, s, out, sch] = process.argv, b = await chromium.launch(), p = await b.newPage({ viewport: { width: +w, height: +w > 800 ? 900 : 844 }, deviceScaleFactor: 1 });
  p.setDefaultTimeout(4000); p.on('console', x => x.type() === 'error' && console.log('KONSOLE', x.text())); p.on('pageerror', e => console.log('FEHLER', e.message));
  await p.goto(`http://localhost:8011/entwuerfe/${d}/index.html#m=${m}${sch ? '&s=' + sch : ''}`); await p.waitForTimeout(500);
  for (const x of (s || '').split(',').filter(Boolean)) { const [a, ...i] = x.split(':'); await p.click(`[data-act="${a}"]${i.length ? `[data-id="${i.join(':')}"]` : ''}`); await p.waitForTimeout(450); }
  await p.screenshot({ path: out, fullPage: process.env.VOLL === '1' }); await b.close();
})();
