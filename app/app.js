/* Steuerung: laden, speichern, Navigation, Bausteine. Die Ansichten stehen in ansicht.js. */
(function () {
  const K = window.Kern, D = window.Daten, M = window.Momente, KEY = 'aufschlag.2027';
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`).replace(/(\d:\d\d) Uhr/g, '$1\u00a0Uhr');
  const zeichen = n => `<svg class="z" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${window.Zeichen[n] || ''}</svg>`;
  const lager = {
    lies(k) { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } },
    schreib(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* privater Modus: gilt dann nur bis zum Schließen */ } },
  };
  // Gespeichertes nur übernehmen, wenn es zur Form passt. Sonst gilt der Standard.
  const form = x => Array.isArray(x) ? 'liste' : typeof x;
  const brauchbar = g => Object.fromEntries(Object.entries(g || {}).filter(([k, v]) => v !== null && (k === 'gefragt' || form(v) === form(K.STANDARD[k]))));
  const wahl = new URLSearchParams(location.hash.slice(1)), moment = M[wahl.get('m')] ? wahl.get('m') : '';
  const A = {
    esc, zeichen, moment,
    z: { ...JSON.parse(JSON.stringify(K.STANDARD)), ...(moment ? {} : brauchbar(lager.lies(KEY))) },
    spiele: [], stand: 0, lage: 'laedt', rang: M.rang,
    tab: '', seite: null, tag: 0, tour: 'atp', suche: '', nurDe: false, rangMehr: 20, alle: false, spricht: false, nachricht: null,
    now: () => moment ? (M[moment].jetzt || M[moment].stand) : Date.now(),
  };
  if (wahl.get('s')) A.z.schrift = +wahl.get('s');
  K.merkeNamen(A.rang);
  const alteAdresse = !moment && D.ADRESSE && /\.github\.io$/.test(location.hostname), neuerOrt = () => `${D.ADRESSE}#umzug=${K.packe(A.z)}`;
  const sichern = () => { if (!moment) lager.schreib(KEY, A.z); };
  // Erster Start nach der alten App: Schriftgröße und selbst gewählte Spieler mitnehmen.
  const mit = K.packeAus(wahl.get('umzug')), einzeln = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
  if (!moment && !lager.lies(KEY)) {
    const a = lager.lies('aufschlag.settings');
    if (mit) { Object.assign(A.z, mit); sichern(); }
    else if (a && typeof a === 'object') { Object.assign(A.z, K.ausAlterApp(a, M.rang)); sichern(); }
  }

  // Das iPhone gibt der App auf dem Home-Bildschirm einen eigenen, leeren Speicher. Ohne Manifest merkt es sich den Link samt Einstellungen.
  if (mit && 'standalone' in navigator && !einzeln) { const l = document.querySelector('link[rel=manifest]'); if (l) l.remove(); }
  // Alte Adresse im Browser: gleich weiter, aber nur wenn die neue antwortet. In der installierten App steht ein Hinweis auf der Startseite.
  if (alteAdresse && !einzeln) fetch(D.ADRESSE, { mode: 'no-cors', cache: 'no-store' }).then(() => location.replace(neuerOrt()), () => { /* bleibt hier */ });

  /* ---------- Laden ---------- */
  let uhr = 0, seit = 0, lauf = 0, patzer = 0;
  async function laden(vonHand) {
    if (moment && vonHand) return sag('Das ist eine Vorführung. In der echten App wird jetzt neu geladen.');
    if (moment) { A.spiele = M[moment].spiele; A.stand = A.now(); A.lage = 'frisch'; return zeichne(); }
    if (seit && Date.now() - seit < 12e3) return; // Läuft schon. Ältere Abfragen hat das iPhone im Hintergrund eingefroren, dann neu beginnen.
    seit = Date.now(); const ich = ++lauf;
    if (!A.stand) {
      const c = lager.lies(KEY + '.spiele');
      if (c && Array.isArray(c.spiele) && Date.now() - c.stand < 3 * K.TAG) { A.spiele = c.spiele; A.stand = c.stand; A.lage = 'holt'; }
    }
    if (vonHand) A.lage = 'laedt';
    zeichne();
    try {
      const r = await K.ladeSpiele(Date.now());
      if (ich !== lauf) return;
      patzer = 0;
      A.spiele = r.spiele; A.stand = r.stand; A.lage = r.halb ? 'halb' : 'frisch';
      lager.schreib(KEY + '.spiele', { stand: r.stand, spiele: r.spiele.filter(m => Math.abs(m.t - r.stand) < 5 * K.TAG) });
    } catch {
      if (ich !== lauf) return;
      patzer++;
      // Beim Aufwachen ist das Netz oft noch nicht da: erst nach dem zweiten Fehlversuch „keine Verbindung“ melden.
      if (A.lage !== 'holt' || patzer > 1 || !navigator.onLine) A.lage = A.stand ? 'alt' : 'leer';
    }
    seit = 0;
    zeichne();
    if (vonHand) sag(standText());
    planen();
    const rc = lager.lies(KEY + '.rang');
    if (rc && rc.rang && rc.rang.atp && rc.rang.wta) A.rang = rc.rang;
    if (!rc || !(rc.geholt > 0) || Date.now() - rc.geholt > K.STD) {
      try { A.rang = await K.ladeRang(); lager.schreib(KEY + '.rang', { geholt: Date.now(), rang: A.rang }); } catch { /* mitgelieferter Stand bleibt, Datum steht dabei */ }
    }
    K.merkeNamen(A.rang);
    zeichne();
  }
  // App geöffnet, aus dem Hintergrund geholt oder wieder im Netz: sofort neue Daten.
  function geoeffnet() {
    if (moment || document.hidden) return;
    patzer = 0;
    if (Date.now() - A.stand < 5e3) return planen(); // mehrere Signale beim selben Öffnen
    if (A.stand && Date.now() - A.stand > 60e3) A.lage = 'holt';
    laden();
  }
  function planen() {
    clearTimeout(uhr);
    if (moment || document.hidden) return;
    const n = Date.now(), eng = A.spiele.some(m => m.st === 'live' || (m.st === 'vor' && Math.abs(m.t - n) < 15 * 60e3));
    uhr = setTimeout(laden, patzer ? [2e3, 5e3, 15e3][patzer - 1] || 60e3 : eng ? 60e3 : 10 * 60e3);
  }
  const standText = () => {
    const u = A.stand ? K.uhr(A.stand) : '';
    return { laedt: 'Spielplan wird geladen …', holt: `Wird aktualisiert. Letzter Stand ${u} Uhr.`, frisch: `Stand ${u} Uhr`, halb: `Stand ${u} Uhr. Ein Teil der Spiele fehlt gerade.`,
      alt: `Keine Verbindung. Stand von ${K.tageZwischen(K.teile(A.stand || 0).tag, K.teile(A.now()).tag) ? K.langDatum(K.teile(A.stand).tag) + ', ' : ''}${u} Uhr.`, leer: 'Spielplan gerade nicht erreichbar.' }[A.lage];
  };
  function antwort() {
    if (!A.spiele.length && A.lage === 'laedt') return { art: 'warten', titel: 'Einen Moment.', zeile: 'Der Spielplan wird geladen.' };
    if (!A.spiele.length && A.lage === 'leer') return { art: 'stoerung', titel: 'Kein Spielplan.', zeile: 'Prüfe dein Internet und tippe auf „Neu laden“. Rangliste und Turniere funktionieren trotzdem.' };
    const a = K.antwort(A.z, A.now(), A.spiele), m = a.m;
    if (m && m.st === 'live' && !K.zu(A.z, m, A.now())) { // Aufgedeckt zählt der Spielstand mehr als „spielt gerade“
      const x = K.standSatz(m, a.i).match(/^(.*?\d:\d(?: nach Sätzen)?\.) ?(.*)$/);
      if (x && /Sätzen/.test(x[1])) return { ...a, titel: x[1], zeile: `${K.knapp(m.p[a.i])} gegen ${K.knapp(m.p[1 - a.i])}`, satz: x[2] };
      a.satz = K.standSatz(m, a.i);
    }
    if (a.art === 'ergebnis' && !a.kommt) a.weiter = weiter(m, m.p[a.i].id);
    return a;
  }

  // Gewonnen, aber die nächste Runde hat noch keinen Termin.
  const RUNDEN = ['Achtelfinale', 'Viertelfinale', 'Halbfinale', 'Finale'];
  function weiter(m, id) {
    const i = m.p.findIndex(p => p.id === id), r = RUNDEN.indexOf(m.runde);
    if (K.sieger(m) !== i || m.runde === 'Finale' || A.now() - m.t > 4 * K.TAG) return '';
    return `steht ${r < 0 ? 'in der nächsten Runde' : `im ${RUNDEN[r + 1]}`}, Termin folgt`;
  }

  /* ---------- Zeichnen ---------- */
  let ent, wurzel, alt = '', quelle = null;
  // Aufgeklapptes bleibt offen, beim Auffrischen und nach „Zurück“.
  const klappe = d => d.firstElementChild.textContent + d.parentElement.textContent.slice(0, 40);
  const aufgeklappt = () => [...wurzel.querySelectorAll('details[open]')].map(klappe);
  function zeichne(richtung) {
    if (!ent) return;
    const html = ent.rahmen(A.seite ? ent.seiten[A.seite.art](A.seite) : ent.tabs[A.tab].sicht());
    document.documentElement.dataset.belag = belag();
    document.documentElement.dataset.schrift = A.z.schrift;
    document.documentElement.dataset.sicht = A.seite ? A.seite.art : A.tab;
    if (ent.vorher) ent.vorher(belag(), wessen());
    if (html === alt && !richtung) return;
    alt = html;
    const offen = richtung === 'zurueck' ? A.zurueckOffen || [] : richtung ? [] : aufgeklappt();
    if (richtung) { ruhe(); still(); if (A.spricht) { A.spricht = false; speechSynthesis.cancel(); } }
    const f = document.activeElement, fk = f && f.dataset ? f.dataset.k : '', pos = f && f.selectionStart;
    wurzel.innerHTML = html;
    if (offen.length) for (const d of wurzel.querySelectorAll('details')) if (offen.includes(klappe(d))) d.open = true;
    const inhalt = wurzel.querySelector('[data-inhalt]');
    if (richtung) {
      scrollTo(0, richtung === 'zurueck' && A.seiteZurueckY || 0);
      if (inhalt) { inhalt.classList.add('kommt-' + richtung); const h = inhalt.querySelector('h1'); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }
      if (inhalt && richtung === 'vor' && quelle && inhalt.animate && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
        const b = inhalt.getBoundingClientRect(), q = quelle, unten = Math.max(0, innerHeight - q.bottom);
        inhalt.animate([{ clipPath: `inset(${Math.max(0, q.top - b.top)}px ${Math.max(0, b.right - q.right)}px ${Math.max(0, inhalt.offsetHeight - innerHeight + unten)}px ${Math.max(0, q.left - b.left)}px round 28px)`, opacity: .2 }, { opacity: 1, offset: .5 }, { clipPath: 'inset(0 0 0 0 round 0)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.32,.72,0,1)' });
      }
    } else if (fk) {
      const n = wurzel.querySelector(`[data-k="${CSS.escape(fk)}"]`);
      if (n) { n.focus({ preventScroll: true }); if (n.type === 'search' && pos != null) n.setSelectionRange(pos, pos); }
    }
    if (ent.danach) ent.danach();
  }
  function belag() {
    if (A.seite && A.seite.art === 'spiel') { const m = spiel(A.seite.id); if (m) return m.tu.belag; }
    return K.belagJetzt(A.z, A.now(), A.spiele);
  }
  // Herren oder Damen: danach richtet sich das Foto.
  function wessen() { const s = A.seite, m = s && s.art === 'spiel' ? spiel(s.id) : s && s.art === 'spieler' ? s : antwort().m; return (m && m.tour) || 'atp'; }
  const spiel = id => A.spiele.find(m => m.id === id);
  // Verlauf: Zurück-Knopf, Wischgeste und Browser gehen denselben Weg. Während ein Sprung läuft, wartet das nächste Tippen.
  const stapel = [];
  let springt = 0, danach = null;
  function spring(n, dann) {
    danach = dann; clearTimeout(springt);
    springt = setTimeout(gelandet, 400); // Vorschau ohne Verlauf
    try { history.go(-n); } catch { gelandet(); }
  }
  function gelandet() { clearTimeout(springt); springt = 0; const d = danach; danach = null; if (d) d(); }
  function gehe(seite) {
    if (springt) { const d = danach; danach = () => { if (d) d(); gehe(seite); }; return; }
    stapel.push({ seite: A.seite, y: scrollY, offen: aufgeklappt() });
    A.seite = seite;
    try { history.pushState({ n: stapel.length }, ''); } catch { /* Vorschau ohne Verlauf */ }
    zeichne('vor');
  }
  function zurueck() {
    const s = stapel.pop();
    A.seite = s ? s.seite : null; A.seiteZurueckY = s ? s.y : 0; A.zurueckOffen = s ? s.offen : [];
    zeichne('zurueck');
  }
  try { history.scrollRestoration = 'manual'; } catch { /* dann ordnet der Browser selbst */ }
  addEventListener('popstate', e => { if (springt) return gelandet(); if (stapel.length > ((e.state && e.state.n) || 0)) zurueck(); });

  let nUhr = 0;
  const ruhe = () => document.getElementById('nachricht').classList.remove('da');
  function sag(text, knopf, ms) {
    A.nachricht = { text, knopf };
    const n = document.getElementById('nachricht');
    n.innerHTML = `<p>${esc(text)}</p>${knopf ? `<button data-act="${knopf[1]}" data-id="${esc(knopf[2] || '')}">${esc(knopf[0])}</button>` : ''}<button class="zu" data-act="nachricht-zu" aria-label="Hinweis schließen">${zeichen('kreuz')}</button>`;
    n.classList.add('da');
    clearTimeout(nUhr); nUhr = setTimeout(() => n.classList.remove('da'), ms || (knopf ? 9000 : 4500));
  }

  /* ---------- Vorlesen ---------- */
  function sprich(text) {
    const s = window.speechSynthesis;
    if (A.spricht) { s.cancel(); A.spricht = false; return zeichne(); }
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE'; u.rate = .95;
    const v = s.getVoices().find(x => x.lang === 'de-DE'); if (v) u.voice = v;
    u.onend = u.onerror = () => { A.spricht = false; zeichne(); };
    A.spricht = true; s.cancel(); s.speak(u); zeichne();
  }

  function kalender(id) {
    const m = spiel(id); if (!m) return;
    const url = URL.createObjectURL(new Blob([K.ics(m, K.empfang(m.tu.tv, A.z.dienste).text)], { type: 'text/calendar;charset=utf-8' }));
    const a = Object.assign(document.createElement('a'), { href: url, download: 'tennis.ics' });
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30e3);
  }

  // Der Ansagetext darf kein Ergebnis behalten, das auf dem Schirm wieder verdeckt oder verlassen ist.
  function still(text) { const a = document.getElementById('ansage'); if (a) a.textContent = text || ''; }
  // Nach dem Aufdecken: ansagen und den Fokus dorthin setzen, wo das Ergebnis jetzt steht.
  function gezeigt(m) {
    const i = K.folge(A.z, m.p)[0], a = document.getElementById('ansage');
    a.textContent = m.st === 'live' ? K.standSatz(m, i) : K.ergebnisSatz(m);
    if (document.activeElement && document.activeElement !== document.body) return;
    const oben = A.seite ? A.seite.art === 'spiel' : antwort().m === m, z = (!oben && wurzel.querySelector(`main [data-act=spiel][data-id="${CSS.escape(m.id)}"]`)) || wurzel.querySelector('h1');
    if (z) { if (z.tagName === 'H1') z.tabIndex = -1; z.focus({ preventScroll: true }); }
  }

  const TOUR = { atp: 'Herren', wta: 'Damen' };
  const wechsel = (l, x) => { const i = l.indexOf(x); i < 0 ? l.push(x) : l.splice(i, 1); };
  const tun = {
    tab(d) { still(); if (stapel.length) { const n = stapel.length; stapel.length = 0; spring(n); } A.seite = null; A.suche = ''; A.seiteZurueckY = 0; A.zurueckOffen = []; const g = A.tab === d.id; A.tab = d.id; A.tag = 0; A.alle = false; zeichne(g ? 'zurueck' : 'neben'); },
    zurueck() { if (!springt && stapel.length) spring(1, zurueck); },
    spiel(d) { gehe({ art: 'spiel', id: d.id }); },
    spieler(d) { gehe({ art: 'spieler', id: d.id, n: d.n, tour: d.tour }); },
    einstellungen() { gehe({ art: 'einstellungen' }); },
    woerter(d) { gehe({ art: 'woerter', wort: d.id }); },
    tag(d) { A.tag = +d.id; A.alle = false; zeichne(); const l = document.querySelector('.tagleiste'); if (l) scrollTo({ top: l.getBoundingClientRect().top + scrollY, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); },
    alle() { A.alle = !A.alle; zeichne(); },
    zeige(d) { const m = A.spiel(d.id), k = m && m.st === 'live' ? 'live' + d.id : d.id; if (!A.z.gezeigt.includes(k)) A.z.gezeigt = [...A.z.gezeigt, k].slice(-200); sichern(); zeichne(); if (m) gezeigt(m); },
    verdecke(d) { A.z.gezeigt = A.z.gezeigt.filter(x => x !== d.id && x !== 'live' + d.id); sichern(); zeichne(); still('Wieder verdeckt.'); const n = [...wurzel.querySelectorAll('[data-act=zeige]')].find(e => e.dataset.id === d.id); if (n) n.focus({ preventScroll: true }); },
    merken(d) {
      const m = spiel(d.id); if (!m) return;
      if (m.id in A.z.gemerkt) { const vorher = JSON.stringify([m.id, A.z.kal[m.id] || 0, A.z.fest[m.id] || 0]), k = m.id in A.z.fest; for (const x of ['gemerkt', 'kal', 'fest']) delete A.z[x][m.id]; sichern(); zeichne(); return sag(k ? 'Entfernt. Den Eintrag löschst du in deinem Kalender.' : 'Nicht mehr gemerkt.', ['Rückgängig', 'merken-zurueck', vorher]); }
      const alt = Object.keys(A.z.gemerkt); if (alt.length > 60) delete A.z.gemerkt[alt[0]];
      A.z.gemerkt[m.id] = m.t; sichern(); zeichne();
      sag(ent.worte.da, m.st === 'vor' && !m.offen ? ['Erinnern', 'kalender', m.id] : null);
    },
    kalender(d) {
      const m = spiel(d.id); if (!m) return;
      A.z.gemerkt[m.id] = A.z.kal[m.id] = m.t; sichern(); zeichne(); kalender(d.id);
      // Wo der nächste Schritt schon auf dem Schirm steht, reicht die Ansage. Aus einer Liste heraus sagt es der Hinweis.
      const text = 'Noch ein Schritt: Tippe in deinem Kalender auf „Hinzufügen“.';
      if (A.seite ? A.seite.art === 'spiel' : antwort().m === m) still(text); else sag(text, ['Ansehen', 'spiel', m.id]);
    },
    // Ob der Eintrag wirklich im Kalender steht, weiß nur sie selbst.
    eingetragen(d) { const m = spiel(d.id); if (!m) return; A.z.fest[m.id] = m.t; sichern(); zeichne(); still(`Dein Kalender erinnert dich um ${K.uhr(m.t - 15 * 60e3)} Uhr.`); },
    'merken-zurueck'(d) { const [id, kal, fest] = JSON.parse(d.id), m = spiel(id); if (m) { A.z.gemerkt[id] = m.t; if (kal) A.z.kal[id] = kal; if (fest) A.z.fest[id] = fest; } sichern(); zeichne(); ruhe(); },
    passt() { A.z.gefragt = true; sichern(); zeichne(); sag('Gespeichert. Ändern kannst du das jederzeit in den Einstellungen.'); },
    liebling(d) {
      const i = A.z.lieblinge.findIndex(l => l[0] === d.id);
      // Was schon offen dastand, bleibt offen.
      if (i < 0) { for (const m of A.spiele) if (m.p.some(p => p.id === d.id) && m.st !== 'vor' && !K.zu(A.z, m, A.now())) A.z.gezeigt = [...A.z.gezeigt, m.st === 'live' ? 'live' + m.id : m.id].slice(-200); A.z.lieblinge.push([d.id, d.n, d.tour]); } else A.z.lieblinge.splice(i, 1);
      sichern(); zeichne(); sag(i < 0 ? `${d.n} ist jetzt ein Liebling.` : `${d.n} ist kein Liebling mehr.`, i < 0 ? null : ['Rückgängig', 'liebling-zurueck', JSON.stringify([d.id, d.n, d.tour, i])]);
    },
    'liebling-zurueck'(d) { const l = JSON.parse(d.id); if (!K.istLiebling(A.z, l[0])) A.z.lieblinge.splice(l[3], 0, l.slice(0, 3)); sichern(); zeichne(); tun['nachricht-zu'](); },
    dienst(d) { wechsel(A.z.dienste, d.id); A.z.gefragt = true; sichern(); zeichne(); },
    'alle-verdecken'() { still(); A.z.alleVerdecken = !A.z.alleVerdecken; sichern(); zeichne(); },
    verdecken() { A.z.verdecken = !A.z.verdecken; sichern(); zeichne(); },
    schrift(d) { A.z.schrift = +d.id; sichern(); zeichne(); },
    tour(d) { ruhe(); A.tour = d.id; A.rangMehr = 20; zeichne(); },
    deutsche() { A.nurDe = !A.nurDe; zeichne(); },
    mehr() { A.rangMehr = 200; zeichne(); },
    leeren() { A.suche = ''; zeichne(); },
    sprich() { sprich(K.vorleseText(A.z, A.now(), A.spiele)); },
    neu() { laden(true); },
    'nachricht-zu'() { ruhe(); },
  };

  /* ---------- Bausteine ---------- */
  const knopf = (act, inhalt, o = {}) => `<button type="button" class="${o.c || 'knopf'}" data-act="${act}" data-k="${esc(act + (o.id || '') + (o.kk || ''))}"${o.id != null ? ` data-id="${esc(o.id)}"` : ''}${o.n ? ` data-n="${esc(o.n)}"` : ''}${o.tour ? ` data-tour="${o.tour}"` : ''}${o.an != null ? ` aria-pressed="${!!o.an}"` : ''}${o.hier ? ' aria-current="page"' : ''}${o.label ? ` aria-label="${esc(o.label)}"` : ''}>${inhalt}</button>`;
  const klang = s => s.toLowerCase().normalize('NFD').replace(/[^a-z]/g, '').replace(/sch|sh|ch|cz|tz|z|c/g, 's').replace(/w|ph|f/g, 'v').replace(/y|j|ie/g, 'i').replace(/k|q|ck/g, 'k').replace(/h/g, '').replace(/(.)\1+/g, '$1');
  function abstand(a, b) {
    let v = [...Array(b.length + 1).keys()];
    for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(v[j] + 1, n[j - 1] + 1, v[j - 1] + (a[i - 1] !== b[j - 1])); v = n; }
    return v[b.length];
  }
  // Rangliste filtern: Zeilen [Platz, vorher, Punkte, id, Name, Land]
  function rangZeilen() {
    const q = A.suche.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const zus = D.RANG_ZUSATZ, l = [];
    // Beim Suchen zählen Herren und Damen, egal welche Liste gerade offen ist.
    for (const t of q ? [A.tour, A.tour === 'atp' ? 'wta' : 'atp'] : [A.tour]) {
      const n = A.rang[t].r.map(x => [...x.slice(0, 6), '', t]), frisch = Math.abs(K.tageZwischen(zus.stand, K.teile(Date.parse(A.rang[t].stand) || 0).tag)) <= 10;
      if (frisch) for (const x of zus[t] || []) if (!n.some(y => y[3] === x[2])) n.push([x[0], x[0], 0, x[2], x[1], 'Deutschland', '', t]);
      l.push(...n);
    }
    const f = l.filter(x => (!A.nurDe || x[5] === 'Deutschland') && (!q || (x[4] + ' ' + x[5]).toLowerCase().includes(q)));
    // Nichts gefunden: „zwerew“ klingt wie „Zverev“.
    if (q.length > 2 && !f.length) {
      const k = klang(q), nah = l.map(x => [Math.min(...x[4].split(' ').map(w => abstand(k, klang(w)))), x]).filter(x => x[0] <= (k.length > 6 ? 2 : k.length > 3 ? 1 : 0)).sort((a, b) => a[0] - b[0]).slice(0, 5).map(x => x[1]);
      if (nah.length) return { alle: nah, sicht: nah, mehr: false, aehnlich: true };
    }
    if (q) { const vorn = x => x[4].toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split(' ').some(w => w.startsWith(q)) ? 0 : 1; f.sort((a, b) => vorn(a) - vorn(b)); }
    return { alle: f, sicht: q || A.nurDe ? f : f.slice(0, A.rangMehr), mehr: !q && !A.nurDe && f.length > A.rangMehr };
  }
  function platz(id) {
    for (const t of ['atp', 'wta']) { const x = A.rang[t].r.find(y => y[3] === id); if (x) return { platz: x[0], vor: x[1], punkte: x[2], land: x[5], tour: t }; }
    const w = D.RANG_ZUSATZ.wta.find(x => x[2] === id);
    return w ? { platz: w[0], vor: w[0], punkte: 0, land: 'Deutschland', tour: 'wta' } : null;
  }
  const bewegung = (platz, vor) => { const d = vor - platz; return !vor || !d ? '' : `${zeichen(d > 0 ? 'hoch' : 'runter')}<span>${Math.abs(d)}</span><span class="nur-ton"> ${Math.abs(d) === 1 ? 'Platz' : 'Plätze'} ${d > 0 ? 'besser' : 'schlechter'}</span>`; };
  // Welche Wörter helfen bei diesem Spiel?
  function hilfen(m) {
    const w = [], zeigen = !K.verdeckt(A.z, m, A.now());
    if (zeigen && m.p.some(p => p.s.some(s => s[0] === 7))) w.push('Tie-Break');
    if (zeigen && m.ende) w.push(m.ende === 'aufgabe' ? 'Aufgabe' : 'Kampflos');
    if (m.p.some(p => p.setz)) w.push('Gesetzt');
    w.push('Satz');
    return D.WOERTER.filter(x => w.includes(x[0]));
  }
  const einstellungen = () => {
    const paar = (id, titel, text, an) => `<li>${knopf(id[0], `<span class="feld-text"><b>${titel}</b>${text ? `<span>${text}</span>` : ''}</span><span class="schalter" aria-hidden="true"></span>`, { c: 'zeile-schalter', id: id[1], an })}</li>`;
    return `<h1>Einstellungen</h1>
      <section><h2>Schriftgröße</h2><div class="wahl" role="group" aria-label="Schriftgröße">${['Normal', 'Groß', 'Sehr groß'].map((n, i) => knopf('schrift', n, { c: `teil gr${i}`, id: i, an: A.z.schrift === i })).join('')}</div></section>
      <section><h2>Meine Lieblinge</h2><ul class="felder">${A.z.lieblinge.map(l => `<li class="liebling-zeile"><span>${esc(l[1])}</span>${knopf('liebling', 'Entfernen', { c: 'knopf klein', id: l[0], n: l[1], tour: l[2], label: `${l[1]} entfernen` })}</li>`).join('') || '<li class="leer">Noch niemand ausgewählt.</li>'}</ul>
        ${knopf('tab', `${zeichen('lupe')}Spieler suchen`, { c: 'knopf', id: 'rang', kk: 'wahl' })}</section>
      <section><h2>Was kannst du empfangen?</h2><p>Danach zeigt die App bei jedem Spiel, ob du es sehen kannst.</p>
        <ul class="felder">${Object.entries(D.SENDER).map(([k, s]) => paar(['dienst', k], s.name, s.frei ? 'kostenlos' : 'mit Abo oder Pass', A.z.dienste.includes(k))).join('')}</ul></section>
      <section><h2>Nichts verraten</h2><ul class="felder">${paar(['verdecken', ''], 'Ergebnisse verdecken', `Bei Lieblingen und ${ent.worte.merk} Spielen stehen Spielstand und Ergebnis erst da, wenn du sie antippst. Das gilt bis 36 Stunden nach Spielbeginn.`, A.z.verdecken)}${A.z.verdecken ? paar(['alle-verdecken', ''], 'Auch alle anderen Spiele', 'Dann ist jedes Ergebnis erst einmal verdeckt.', A.z.alleVerdecken) : ''}</ul></section>
      <section><h2>Tennis-Wörter</h2><p>Von Aufschlag bis Tie-Break, kurz erklärt.</p>${knopf('woerter', `${zeichen('buch')}Wörter ansehen`, { id: '' })}</section>
      <section class="herkunft"><h2>Woher die Angaben kommen</h2><p>Spiele, Ergebnisse und Rangliste: ESPN. Sender und Termine: von Hand gepflegt, Stand ${D.STAND_TV}. Kurzfristige Änderungen im Fernsehprogramm sind möglich.</p></section>`;
  };
  const woerter = s => `<h1>Tennis-Wörter</h1><div class="woerter">${D.WOERTER.map(([w, t]) => `<details${s.wort === w ? ' open' : ''}><summary>${w}</summary><p>${t}</p></details>`).join('')}</div>`;

  const empf = m => { const e = K.empfang(m.tu.tv, A.z.dienste); return K.teile(m.t).tag < '2027' ? { ...e, offen: '' } : e; };
  // „Erinnern“ öffnet den Kalendereintrag mit Wecker. Fertig ist es erst, wenn sie das Bestätigen selbst gemeldet hat.
  function erinnern(m, haupt, neben, text) {
    if (m.offen) return m.id in A.z.gemerkt ? knopf('merken', `${zeichen('haken')}Gemerkt`, { c: neben + ' an', id: m.id, an: true, kk: 'gross' }) : knopf('merken', `${zeichen('plus')}Merken`, { c: haupt, id: m.id, an: false, kk: 'gross' });
    if (m.id in A.z.fest) return knopf('merken', 'Erinnerung entfernen', { c: neben, id: m.id, kk: 'gross' });
    if (m.id in A.z.kal) return knopf('eingetragen', `${zeichen('haken')}Habe ich gemacht`, { c: haupt, id: m.id }) + knopf('kalender', 'Kalender noch einmal öffnen', { c: neben, id: m.id }) + (text ? knopf('merken', 'Doch nicht erinnern', { c: 'text', id: m.id, kk: 'gross' }) : '');
    return knopf('kalender', `${zeichen('glocke')}Erinnern`, { c: haupt, id: m.id }) + (m.id in A.z.gemerkt ? knopf('merken', `${zeichen('haken')}Gemerkt`, { c: neben + ' an', id: m.id, an: true, kk: 'gross' }) : '');
  }
  // Dieselbe Aktion in jeder Spielzeile.
  const glocke = (m, c, c2 = c) => m.id in A.z.gemerkt ? m.id in A.z.kal && !(m.id in A.z.fest) && !m.offen ? knopf('spiel', `${zeichen('glocke')}<span>Noch 1 Schritt</span>`, { c, id: m.id, kk: 'schritt' }) : knopf('merken', `${zeichen('haken')}<span>${m.id in A.z.fest ? 'Erinnert' : 'Gemerkt'}</span>`, { c: c2, id: m.id, an: true, kk: 'l' }) : m.offen ? knopf('merken', `${zeichen('plus')}<span>Merken</span>`, { c, id: m.id, an: false, kk: 'l' }) : knopf('kalender', `${zeichen('glocke')}<span>Erinnern</span>`, { c, id: m.id, kk: 'l' });
  const wecker = m => m.st !== 'vor' || m.offen ? null : m.id in A.z.fest ? ['Dein Kalender erinnert dich um', `${K.uhr(m.t - 15 * 60e3)} Uhr`] : m.id in A.z.kal ? ['Noch ein Schritt', `Im Kalender auf „Hinzufügen“ tippen, dann klingelt es um ${K.uhr(m.t - 15 * 60e3)}\u00a0Uhr`] : null;
  // Sender in Listen: erst ihre eigenen, dann der sichere.
  function kanal(m) {
    const tv = D.TV[m.tu.tv] || D.TV.tour, d = A.z.dienste, kurz = l => l.map(k => D.SENDER[k].kurz || D.SENDER[k].name).join(' oder '), alle = tv.alle.filter(k => d.includes(k)), teil = tv.auswahl.filter(k => d.includes(k));
    const abo = l => l.every(k => D.SENDER[k].frei) ? '' : ' (Abo)';
    const z = alle.length ? [['ja', `${zeichen('haken')}<span>${esc(kurz(alle))}</span>`]] : [...(teil.length ? [['', `<span>Vielleicht: ${esc(kurz(teil))}</span>`]] : tv.alle.length ? [] : [['', `<span>Einzelne Spiele: ${esc(kurz(tv.auswahl))}${abo(tv.auswahl)}</span>`]]), ...(tv.alle.length ? [['', `<span>Sicher: ${esc(kurz(tv.alle))}${abo(tv.alle)}</span>`]] : [])];
    return `<span class="kanal">${z.map(x => `<span class="${x[0]}">${x[1]}</span>`).join('')}</span>`;
  }
  // Sender als Zeilen: erst was sie empfangen kann, dann was sicher zeigt.
  function sender(m) {
    const tv = D.TV[m.tu.tv] || D.TV.tour, d = A.z.dienste, name = l => l.map(k => D.SENDER[k].name).join(' oder '), frei = l => l.every(k => D.SENDER[k].frei) ? 'kostenlos' : 'mit Abo';
    const alle = tv.alle.filter(k => d.includes(k)), teil = tv.auswahl.filter(k => d.includes(k));
    const z = alle.length ? [[name(alle), 'Kannst du sehen', 'ja']] : [...(teil.length ? [[`Vielleicht auf ${name(teil)}`, frei(teil), 'vielleicht']] : tv.alle.length ? [] : [[`Einzelne Spiele auf ${name(tv.auswahl)}`, frei(tv.auswahl), 'nein']]), ...(tv.alle.length ? [[`Sicher auf ${name(tv.alle)}`, frei(tv.alle), 'nein']] : [])];
    return `<span class="sender-zeilen">${z.map(x => `<span class="${x[2]}"><b>${esc(x[0])}</b> <span>${x[1]}</span></span>`).join('')}</span>`;
  }
  const kopfStand = () => ({ laedt: 'wird geladen', holt: 'wird aktualisiert', frisch: `Stand ${K.uhr(A.stand)} Uhr`, halb: `Stand ${K.uhr(A.stand)} Uhr` }[A.lage] || 'keine Verbindung');
  // Aufgedecktes lässt sich wieder verdecken.
  const wieder = (m, c) => !K.zu(A.z, m, A.now()) && K.zu({ ...A.z, gezeigt: [] }, m, A.now()) ? knopf('verdecke', 'Wieder verdecken', { c, id: m.id }) : '';
  const was = id => { const n = K.naechstes(A.z, A.now(), A.spiele, id); return n ? (n.st === 'live' ? 'spielt gerade' : `spielt ${K.wann(n.t, A.now(), n.offen)}`) : A.lage === 'leer' ? 'Spielplan gerade nicht erreichbar' : A.lage === 'laedt' && !A.spiele.length ? 'wird geladen' : K.nochVerdeckt(A.z, A.now(), A.spiele, id) ? 'hat gespielt, Ergebnis verdeckt' : (l => l && weiter(l, id))(A.spiele.filter(m => m.st === 'aus' && m.p.some(p => p.id === id)).pop()) || 'zurzeit kein Spiel angesetzt'; };
  function leerTag(tag, n, tv) {
    if (A.lage === 'leer') return 'Der Spielplan ist gerade nicht erreichbar.';
    if (A.lage === 'laedt' && !A.spiele.length) return 'Der Spielplan wird geladen.';
    if (n < 0) return 'An diesem Tag gab es keine Spiele.';
    const s = K.naechsteTurniere(tag)[0];
    if (s && s.von <= tag) return s.feed ? `${s.name} läuft. Die Spiele stehen noch nicht fest.` : `${s.name} läuft, zu sehen bei ${tv(s)}. Einzelne Uhrzeiten haben wir dafür nicht.`;
    return n > 0 && A.spiele.length ? 'Für diesen Tag steht noch kein Spiel fest. Meist kommt der Plan am Abend vorher.' : 'Kein Tennis angesetzt.';
  }
  // Einmalige Frage, bis sie beantwortet ist.
  const frage = c => A.z.gefragt ? '' : `<section class="frage"><h2>Was kannst du empfangen?</h2><p>${A.z.dienste.length ? `Eingestellt: ${A.z.dienste.map(k => D.SENDER[k].name).join(', ')}.` : 'Noch nichts eingestellt.'}</p><div class="tasten">${knopf('passt', 'Das passt', { c })}${knopf('einstellungen', 'Ändern', { c, kk: 'frage' })}</div></section>`;
  const umzug = c => alteAdresse && einzeln ? `<section class="frage"><h2>Die App ist umgezogen</h2><p>Öffne die neue Adresse und füge sie dort zum Home-Bildschirm hinzu. Deine Lieblinge und die Schriftgröße kommen mit. Danach kannst du dieses Symbol löschen.</p><div class="tasten"><a class="${c}" href="${esc(neuerOrt())}" target="_blank" rel="noopener">Neue Adresse öffnen</a></div></section>` : '';
  const lexikon = c => knopf('woerter', `${zeichen('buch')}Tennis-Wörter erklärt`, { c, id: '', kk: 'heim' });
  const punkte = n => n ? `, <span class="ganz">${n.toLocaleString('de-DE')} Punkte</span>` : '';
  const niemand = () => `<p class="lead">Niemand mit „${esc(A.suche)}“ gefunden. Die Liste reicht bis Platz 150, dazu kommen einige deutsche Namen.</p>`;
  const rangStand = () => { const t = K.langDatum(K.teile(Date.parse(A.rang[A.tour].stand)).tag); return `Weltrangliste vom ${t}.${rangZeilen().alle.some(x => x[0] > 150) && A.tour === 'wta' ? ` Plätze ab 151 vom ${K.langDatum(D.RANG_ZUSATZ.stand)}.` : ''}`; };
  // Nachtspiele gehören zum nächsten Datum: „In der Nacht zu Dienstag, 27. Januar“.
  const tagZeile = m => { const w = K.teile(m.t), x = K.tvTag(m.t); return !m.offen && w.h < 6 ? `In der Nacht zu ${K.wochentag(w.tag)}, ${K.langDatum(w.tag)}` : `${K.tagName(x, A.now())}, ${K.langDatum(x)}`; };
  const zeigen = (m, c, kk) => knopf('zeige', `${zeichen('auge')}${m.st === 'live' ? 'Spielstand' : 'Ergebnis'} zeigen`, { c, id: m.id, kk });
  const tvJahr = s => { const t = D.TV[s.tv], n = l => l.map(k => D.SENDER[k].kurz || D.SENDER[k].name).join(', ') + (l.some(k => D.SENDER[k].frei) ? '' : ' (Abo)'); return [t.alle.length ? n(t.alle) : '', t.auswahl.length ? `Ausgewählte Spiele: ${n(t.auswahl)}` : ''].filter(Boolean).join('. '); };
  // Flagge als runde Fläche, die Länder stehen immer auch als Wort dabei.
  const FL = window.Flaggen || {}, blatt = document.createElement('style');
  blatt.textContent = Object.values(FL).map(([c, svg]) => `.f-${c}{background-image:url("data:image/svg+xml,${encodeURIComponent(svg)}")}`).join('');
  document.head.append(blatt);
  const flagge = land => `<i class="flagge${FL[land] ? ' f-' + FL[land][0] : ''}" aria-hidden="true"></i>`;
  // „Zverev spielt heute Nacht um 3:45 Uhr.“ → davor, große Zahl, danach. Ohne Zahl bleibt der Satz ganz.
  const zerlege = t => { const x = t.match(/^(.*?) ?(\d+:\d+) ?(.*)$/); return x ? { vor: x[1], zahl: x[2], nach: x[3] } : null; };
  Object.assign(A, { kanal, punkte, niemand, glocke, wecker, sender, kopfStand, wieder, flagge, zerlege, tagZeile, zeigen, tvJahr, TOUR, empf, erinnern, was, leerTag, rangStand, frage, umzug, lexikon, zeichne: () => zeichne(), antwort, standText, spiel, knopf, rangZeilen, platz, bewegung, hilfen, einstellungen, woerter, sag,
    kannSprechen: 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window,
    // Vorführung mit festem Zeitpunkt: steht statt der Uhrzeit im Kopf, damit nichts über dem Bild liegt.
    kopfZeit: () => !moment ? kopfStand() : (d => `${moment === 'jetzt' ? 'Vorschau' : 'Vorführung'} vom<br>${d.split('-').reverse().map(Number).join('.')}, ${K.uhr(A.now())}`)(K.teile(A.now()).tag),
    start(entwurf) {
      ent = entwurf; wurzel = document.getElementById('app'); document.body.append(Object.assign(document.createElement('p'), { id: 'ansage', className: 'nur-ton', role: 'status' })); A.tab = Object.keys(ent.tabs)[0];
      document.addEventListener('click', e => { const b = e.target.closest('[data-act]'); quelle = b ? b.getBoundingClientRect() : null; if (b && tun[b.dataset.act]) { e.preventDefault(); tun[b.dataset.act](b.dataset); } });
      document.addEventListener('input', e => { if (e.target.id === 'suche') { A.suche = e.target.value; zeichne(); } });
      document.addEventListener('keydown', e => { if (e.key === 'Escape' && A.seite) tun.zurueck(); });
      document.addEventListener('touchstart', () => {}, { passive: true }); // :active auf iOS
      document.addEventListener('visibilitychange', () => { if (document.hidden) planen(); else geoeffnet(); });
      for (const x of ['pageshow', 'focus', 'online']) addEventListener(x, geoeffnet);
      addEventListener('hashchange', () => location.reload());
      if (!moment && 'serviceWorker' in navigator) {
        // Neue Fassung geladen: erst beim nächsten Öffnen wechseln, nie mitten im Lesen.
        const hatte = !!navigator.serviceWorker.controller; let neu = false;
        navigator.serviceWorker.addEventListener('controllerchange', () => { neu = hatte; });
        document.addEventListener('visibilitychange', () => { if (document.hidden) return; if (neu) location.reload(); else navigator.serviceWorker.getRegistration().then(r => r && r.update()).catch(() => { /* ohne Netz bleibt die Fassung */ }); });
        navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).catch(() => { /* läuft auch ohne, dann nur mit Netz */ });
      }
      laden();
    } });
  window.App = A;
})();
