/* Kern: Daten holen, Zeiten, Sender, Verdecken, Sätze.
   Läuft im Browser und in Node (Tests), kennt keine Oberfläche. */
(function (root) {
  const D = root.Daten;
  const STD = 3600e3, TAG = 24 * STD, ZONE = 'Europe/Berlin';
  const FEED = 'https://site.api.espn.com/apis/site/v2/sports/tennis/';

  /* ---------- Zeit (immer deutsche Zeit) ---------- */
  const fmt = new Intl.DateTimeFormat('de-DE', { timeZone: ZONE, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  function teile(t) {
    const o = {};
    for (const p of fmt.formatToParts(new Date(t))) o[p.type] = p.value;
    return { tag: `${o.year}-${o.month}-${o.day}`, h: +o.hour, mi: o.minute };
  }
  // Fernsehtag: beginnt um 6 Uhr. Ein Spiel um 3:45 Uhr gehört zum Abend davor.
  const tvTag = t => teile(t - 6 * STD).tag;
  const plusTage = (tag, n) => new Date(Date.parse(tag + 'T12:00Z') + n * TAG).toISOString().slice(0, 10);
  const tageZwischen = (a, b) => Math.round((Date.parse(b) - Date.parse(a)) / TAG);
  const uhr = t => { const x = teile(t); return `${x.h}:${x.mi}`; };
  const datum = (tag, opt) => new Intl.DateTimeFormat('de-DE', { timeZone: 'UTC', ...opt }).format(new Date(tag + 'T12:00Z'));
  const wochentag = tag => datum(tag, { weekday: 'long' });
  const langDatum = tag => datum(tag, { day: 'numeric', month: 'long' });
  function tagName(tag, now) {
    const n = tageZwischen(tvTag(now), tag);
    return n === 0 ? 'Heute' : n === 1 ? 'Morgen' : n === -1 ? 'Gestern' : wochentag(tag);
  }
  function wann(t, now, offen) {
    const x = teile(t), tag = offen ? x.tag : tvTag(t), n = tageZwischen(tvTag(now), tag);
    const um = `um ${uhr(t)} Uhr`;
    if (!offen && x.h < 6) {
      if (n === 0) return `heute Nacht ${um}`;
      if (n === -1) return `letzte Nacht ${um}`;
      return `in der Nacht auf ${wochentag(plusTage(tag, 1))} ${um}`;
    }
    const zeit = offen ? '' : ' ' + um;
    const teil = offen ? '' : x.h < 11 ? 'früh' : x.h >= 18 ? 'Abend' : '';
    if (n === 0) return (teil === 'Abend' ? 'heute Abend' : teil ? 'heute früh' : 'heute') + zeit;
    if (n === 1) return (teil === 'Abend' ? 'morgen Abend' : teil ? 'morgen früh' : 'morgen') + zeit;
    if (n === -1) return (teil === 'Abend' ? 'gestern Abend' : 'gestern') + zeit;
    if (n > 1 && n < 7) return `am ${wochentag(tag)}${zeit}`;
    return `am ${langDatum(tag)}${zeit}`;
  }
  function inZeit(t, now) {
    const min = Math.round((t - now) / 60e3);
    if (min <= 0) return 'gleich';
    if (min < 60) return `in ${min} ${min === 1 ? 'Minute' : 'Minuten'}`;
    const h = Math.round(min / 60);
    return h < 24 ? `in ${h} ${h === 1 ? 'Stunde' : 'Stunden'}` : '';
  }

  /* ---------- Wörter ---------- */
  const RUNDE = { 'Round 1': '1. Runde', 'Round 2': '2. Runde', 'Round 3': '3. Runde', 'Round 4': 'Achtelfinale', 'Round of 16': 'Achtelfinale', 'Round of 32': '2. Runde',
    Quarterfinal: 'Viertelfinale', Semifinal: 'Halbfinale', Final: 'Finale', 'Round Robin': 'Gruppenspiel' };
  const LAND_FEST = { USA: 'USA', 'Great Britain': 'Großbritannien', Korea: 'Südkorea', Macedonia: 'Nordmazedonien', 'Chinese Taipei': 'Taiwan', 'Hong Kong': 'Hongkong', 'Bosnia and Herzegovina': 'Bosnien und Herzegowina' };
  const LAENDER = (() => {
    const en = new Intl.DisplayNames('en', { type: 'region' }), de = new Intl.DisplayNames('de', { type: 'region' }), o = {};
    for (let a = 65; a < 91; a++) for (let b = 65; b < 91; b++) {
      const c = String.fromCharCode(a, b);
      try { const n = en.of(c); if (n && n !== c) o[n] = de.of(c); } catch { /* kein Land */ }
    }
    return Object.assign(o, LAND_FEST);
  })();
  const land = n => LAENDER[n] || n || '';
  // „Alexander Zverev“ → „Zverev“. Bei mehreren Vornamen kennt nur die Rangliste den Nachnamen.
  const nach = {};
  const kurz = n => nach[n] || (n.includes(' ') ? n.slice(n.indexOf(' ') + 1) : n);

  // Chinesische Namen stehen in der Quelle mit dem Nachnamen zuerst.
  const knapp = p => p.offen ? p.n : p.land === 'China' && !nach[p.n] ? p.n.split(' ')[0] : kurz(p.n);

  /* ---------- Feed lesen ---------- */
  const NAMELOS = /^(tbd|bye|qualifier|lucky loser)?$/i;
  function turnierVon(name) {
    const s = D.SAISON.find(x => x.feed && x.feed.test(name || ''));
    if (s) return { id: s.id, name: s.name, belag: s.belag, tv: s.tv, slam: !!s.slam };
    const sauber = String(name || 'Turnier').replace(/ (presented|powered) by.*$/i, '').slice(0, 60);
    return { id: '', name: sauber, belag: 'hart', tv: 'tour', slam: false };
  }
  function lies(boards) {
    const alle = new Map();
    for (const b of boards) for (const e of (b && b.events) || []) {
      const tu = turnierVon(e.name);
      for (const g of e.groupings || []) {
        const slug = (g.grouping && g.grouping.slug) || '';
        if (!/singles/.test(slug) || /qualif/.test(slug)) continue;
        for (const c of g.competitions || []) {
          const runde = (c.round && c.round.displayName) || '';
          if (/qualif/i.test(runde) || alle.has(c.id)) continue;
          const cs = (c.competitors || []).slice().sort((a, z) => (a.order || 0) - (z.order || 0));
          if (cs.length !== 2 || cs.some(p => !p.athlete || NAMELOS.test(p.athlete.displayName || ''))) continue;
          const t = Date.parse(c.date);
          if (!t) continue;
          const ty = (c.status && c.status.type) || {};
          if (/CANCEL|POSTPONE/.test(ty.name || '')) continue;
          alle.set(c.id, {
            id: String(c.id), t, offen: c.timeValid === false, tour: /women/.test(slug) ? 'wta' : 'atp', tu,
            runde: RUNDE[runde] || runde, st: ty.state === 'in' ? 'live' : ty.state === 'post' ? 'aus' : 'vor',
            ende: /RETIRED/.test(ty.name) ? 'aufgabe' : /WALKOVER/.test(ty.name) ? 'kampflos' : '',
            platz: (c.venue && c.venue.court) || '',
            p: cs.map(x => ({ id: String((x.athlete && x.athlete.id) || x.id), n: x.athlete.displayName, land: land(x.athlete.flag && x.athlete.flag.alt),
              setz: (x.curatedRank && x.curatedRank.current <= 32 && x.curatedRank.current) || 0, sieg: !!x.winner,
              s: (x.linescores || []).map(l => l.tiebreak != null ? [l.value, l.tiebreak] : [l.value]) })),
          });
        }
      }
    }
    return [...alle.values()].sort((a, b) => a.t - b.t);
  }
  function liesRang(j) {
    const r = j && j.rankings && j.rankings[0];
    if (!r || !(r.ranks || []).length) return null;
    return { stand: r.update || '', r: r.ranks.map(x => [x.current, x.previous, Math.round(x.points), String(x.athlete.id), x.athlete.displayName, land(x.athlete.flagAltText), x.athlete.lastName || '']) };
  }
  const merkeNamen = rang => { for (const k of ['atp', 'wta']) for (const x of (rang[k] && rang[k].r) || []) if (x[6]) nach[x[4]] = x[6]; };

  async function hol(url, ms = 9000) {
    const ab = new AbortController(), uhrwerk = setTimeout(() => ab.abort(), ms);
    try {
      const r = await fetch(url, { signal: ab.signal, cache: 'no-store' });
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally { clearTimeout(uhrwerk); }
  }
  async function ladeSpiele(now) {
    const von = plusTage(tvTag(now), -1).replace(/-/g, ''), bis = plusTage(tvTag(now), 3).replace(/-/g, '');
    const r = await Promise.allSettled(['atp', 'wta'].map(t => hol(`${FEED}${t}/scoreboard?dates=${von}-${bis}`)));
    const gut = r.filter(x => x.status === 'fulfilled').map(x => x.value);
    if (!gut.length) throw new Error('Spielplan nicht erreichbar');
    return { stand: now, halb: gut.length < 2, spiele: lies(gut) };
  }
  async function ladeRang() {
    const [a, w] = await Promise.all(['atp', 'wta'].map(t => hol(`${FEED}${t}/rankings`).then(liesRang)));
    if (!a || !w) throw new Error('Rangliste leer');
    return { atp: a, wta: w };
  }

  /* ---------- Sender ---------- */
  function empfang(tvId, dienste) {
    const tv = D.TV[tvId] || D.TV.tour, name = k => D.SENDER[k].name;
    const alle = tv.alle.filter(k => dienste.includes(k)), teil = tv.auswahl.filter(k => dienste.includes(k));
    const oder = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' oder ' + l[l.length - 1];
    if (alle.length) return { kann: 'ja', sender: oder(alle.map(name)), text: `Kannst du sehen: ${oder(alle.map(name))}`, offen: tv.offen };
    if (teil.length) return { kann: 'vielleicht', sender: oder(teil.map(name)), text: `${teil.every(k => D.SENDER[k].frei) ? 'Kostenlos, falls' : 'Falls'} ${oder(teil.map(name))} das Spiel zeigt.${tv.alle.length ? ` Sicher mit ${oder(tv.alle.map(name))} (Abo).` : ' Dort laufen nur ausgewählte Spiele.'}`, offen: tv.offen };
    const sicher = tv.alle.length ? tv.alle : tv.auswahl;
    return { kann: 'nein', sender: oder(sicher.map(name)), text: tv.alle.length ? `Nur mit ${oder(tv.alle.map(name))}${tv.alle.some(k => D.SENDER[k].frei) ? '' : ' (Abo)'}.${tv.auswahl.length ? ` Einzelne Spiele auch bei ${oder(tv.auswahl.map(name))}.` : ''}` : `Einzelne Spiele bei ${oder(sicher.map(name))}.`, offen: tv.offen };
  }

  /* ---------- Spielstand in Worten ---------- */
  const saetze = m => m.p[0].s.map((a, i) => [a, m.p[1].s[i] || [0]]);
  const gewonnen = (a, b) => (a[0] >= 6 && a[0] - b[0] >= 2) || (a[0] === 7 && b[0] >= 5);
  const satzstand = m => saetze(m).reduce((r, [a, b]) => { if (gewonnen(a, b)) r[0]++; else if (gewonnen(b, a)) r[1]++; return r; }, [0, 0]);
  const sieger = m => m.p[0].sieg ? 0 : m.p[1].sieg ? 1 : -1;
  function satzText(m, seite = 0) {
    return saetze(m).map(x => { const [a, b] = seite ? [x[1], x[0]] : x; return `${a[0]}:${b[0]}`; }).join(', ');
  }
  // „Zverev führt 2:1 nach Sätzen. Im 4. Satz steht es 3:2.“
  function standSatz(m, i) {
    const s = saetze(m); if (!s.length) return 'Das Spiel hat gerade begonnen.';
    const st = satzstand(m), ich = i == null || i < 0 ? (st[1] > st[0] ? 1 : 0) : i, a = st[ich], b = st[1 - ich], wer = knapp(m.p[a >= b ? ich : 1 - ich]), l = s[s.length - 1];
    const erst = !a && !b ? '' : a === b ? `Nach Sätzen steht es ${a}:${b}.` : `${wer} führt ${Math.max(a, b)}:${Math.min(a, b)} nach Sätzen.`;
    if (gewonnen(l[0], l[1]) || gewonnen(l[1], l[0])) return erst;
    const x = a >= b ? ich : 1 - ich, u = l[x][0], v = l[1 - x][0];
    return `${erst} Im ${s.length}. Satz steht es ${u}:${v}${u === v ? '' : ` für ${knapp(m.p[u > v ? x : 1 - x])}`}.`.replace(/(\d):(\d) für/, (_, c, d) => `${Math.max(c, d)}:${Math.min(c, d)} für`).trim();
  }
  function ergebnisSatz(m, seite) {
    const s = sieger(m);
    if (s < 0) return 'Das Spiel ist beendet.';
    const i = seite == null ? s : seite, wer = knapp(m.p[i]), g = knapp(m.p[1 - i]), st = satzstand(m);
    if (m.ende === 'kampflos') return s === i ? `${wer} ist kampflos weiter.` : `${wer} konnte nicht antreten.`;
    if (m.ende === 'aufgabe') return s === i ? `${wer} ist weiter, ${g} musste aufgeben.` : `${wer} musste aufgeben.`;
    return `${wer} hat ${st[i]}:${st[1 - i]} ${s === i ? 'gewonnen' : 'verloren'}.`;
  }

  /* ---------- Zustand ---------- */
  const STANDARD = { lieblinge: [['2375', 'Alexander Zverev', 'atp'], ['5260', 'Eva Lys', 'wta']], dienste: ['euro', 'joyn', 'df1', 'tch'], verdecken: true, alleVerdecken: false, schrift: 0, gemerkt: {}, kal: {}, fest: {}, gezeigt: [] };
  // Einstellungen der App von 2026. Ihre sechs voreingestellten Spieler hat niemand ausgesucht, die zählen nicht.
  function ausAlterApp(alt, rang) {
    const norm = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(), vor = ['alcaraz', 'sinner', 'fonseca', 'mensik', 'andreeva', 'lys'];
    const alle = ['atp', 'wta'].flatMap(t => rang[t].r.map(x => [x[3], x[4], t])), l = STANDARD.lieblinge.slice(), wahl = Array.isArray(alt.featured) ? alt.featured : vor;
    for (const id of wahl) if (!vor.includes(id)) {
      const n = norm(((alt.trackedMeta || {})[id] || {}).name), x = alle.find(y => n ? norm(y[1]) === n : norm(y[1]).split(' ').pop() === norm(id));
      if (x && !l.some(y => y[0] === x[0])) l.push(x);
    }
    return { schrift: alt.fontScale >= 1.16 ? 2 : alt.fontScale >= 1.08 ? 1 : 0, lieblinge: wahl.includes('lys') ? l : l.filter(x => x[1] !== 'Eva Lys') };
  }
  // Umzug auf eine andere Adresse: Die Einstellungen reisen im Link mit, denn jede Adresse hat ihren eigenen Speicher.
  const packe = z => encodeURIComponent(JSON.stringify({ l: z.lieblinge, d: z.dienste, s: z.schrift, v: z.verdecken, a: z.alleVerdecken, g: !!z.gefragt }));
  function packeAus(text) {
    try {
      const x = JSON.parse(text), l = x.l.filter(y => Array.isArray(y) && /^\d+$/.test(y[0]) && typeof y[1] === 'string' && /^(atp|wta)$/.test(y[2])).slice(0, 40).map(y => [String(y[0]), y[1].slice(0, 60), y[2]]);
      return { lieblinge: l, dienste: x.d.filter(k => Object.hasOwn(D.SENDER, k)), schrift: [0, 1, 2].includes(x.s) ? x.s : 0, verdecken: x.v !== false, alleVerdecken: x.a === true, gefragt: x.g === true };
    } catch { return null; }
  }
  const istLiebling = (z, id) => z.lieblinge.some(l => l[0] === id);
  const lieblingIn = (z, m) => { const i = z.lieblinge.map(l => m.p.findIndex(p => p.id === l[0])).filter(x => x >= 0); return i.length ? i[0] : -1; };
  // Verdeckt: Spiel eines Lieblings oder ein gemerktes Spiel, jünger als 36 Stunden, noch nicht aufgedeckt.
  const betrifft = (z, m) => z.alleVerdecken || lieblingIn(z, m) >= 0 || m.id in z.gemerkt;
  const verdeckt = (z, m, now) => z.verdecken && m.st === 'aus' && now - m.t < 36 * STD && !z.gezeigt.includes(m.id) && betrifft(z, m);
  // Läuft ein solches Spiel gerade, bleibt der Spielstand ebenso verdeckt, bis man ihn sehen will.
  const zu = (z, m, now) => verdeckt(z, m, now) || (z.verdecken && m.st === 'live' && !z.gezeigt.includes('live' + m.id) && betrifft(z, m));
  // Eine spätere Paarung würde das verdeckte Ergebnis verraten: dann stehen beide Namen da.
  function paarung(z, m, now, spiele) {
    return m.p.map(p => {
      const v = spiele.find(x => x !== m && x.t < m.t && x.tu.name === m.tu.name && x.p.some(q => q.id === p.id) && verdeckt(z, x, now));
      return v && m.st !== 'live' ? { n: v.p.map(knapp).join(' oder '), offen: true, land: '', setz: 0 } : p;
    });
  }
  const RUNDENWERT = { Finale: 5, Halbfinale: 4, Viertelfinale: 3, Achtelfinale: 1 };
  function wert(z, m) {
    let w = 0;
    if (lieblingIn(z, m) >= 0) w += 20;
    if (m.st === 'live') w += 4;
    if (m.p.some(p => p.land === 'Deutschland')) w += 8;
    w += (RUNDENWERT[m.runde] || 0) * 2;
    if (m.p.every(p => p.setz)) w += 2;
    if (m.p.some(p => p.setz && p.setz <= 4)) w += 2;
    return w;
  }
  const amTag = (spiele, tag) => spiele.filter(m => tvTag(m.t) === tag);
  // Mit verdecktem Ergebnis zählt die offene Paarung immer, sonst verriete ihr Fehlen den Ausgang.
  const wichtige = (z, l, now, spiele) => l.filter(m => wert(z, m) >= 6 || paarung(z, m, now, spiele).some(p => p.offen));
  // Reihenfolge der Namen: Liebling zuerst, überall.
  const folge = (z, p) => !p[0].offen && istLiebling(z, p[0].id) ? [0, 1] : !p[1].offen && istLiebling(z, p[1].id) ? [1, 0] : [0, 1];
  const nochVerdeckt = (z, now, spiele, id) => spiele.find(m => m.p.some(p => p.id === id) && verdeckt(z, m, now));
  function naechstes(z, now, spiele, id) {
    if (nochVerdeckt(z, now, spiele, id)) return null; // ein Termin verriete, wer gewonnen hat
    return spiele.find(m => m.st !== 'aus' && m.t > now - 6 * STD && m.p.some(p => p.id === id));
  }
  const naechsteTurniere = tag => D.SAISON.filter(s => s.bis >= tag);

  // Die eine Antwort des Tages.
  function antwort(z, now, spiele) {
    const heute = tvTag(now), fav = spiele.filter(m => lieblingIn(z, m) >= 0 || m.id in z.gemerkt);
    const g = m => { const i = Math.max(0, lieblingIn(z, m)); return { ich: knapp(m.p[i]), du: paarung(z, m, now, spiele)[1 - i], i }; };
    // Rangfolge: Läuft gerade, dann nach Reihenfolge der Lieblinge, gemerkte Spiele zuletzt.
    const rang = m => { const i = z.lieblinge.findIndex(l => m.p.some(p => p.id === l[0])); return i < 0 ? 99 : i; };
    const erste = l => l.reduce((a, b) => a && rang(a) <= rang(b) ? a : b, undefined);
    const live = erste(fav.filter(m => m.st === 'live'));
    if (live) { const x = g(live); return { art: 'live', m: live, i: x.i, titel: `${x.ich} spielt gerade.`, zeile: `gegen ${knapp(live.p[1 - x.i])}` }; }
    const naht = fav.filter(m => m.st === 'vor' && m.t > now - 6 * STD && m.t - now < 40 * STD && !nochVerdeckt(z, now, spiele, (z.lieblinge[rang(m)] || [''])[0])), kommt = erste(naht);
    let letzte = erste(fav.filter(m => m.st === 'aus' && now - m.t < 16 * STD).reverse());
    if (letzte && kommt && rang(kommt) < rang(letzte)) letzte = null; // Zverevs nächstes Spiel geht vor Ergebnissen anderer
    if (letzte && verdeckt(z, letzte, now)) { const x = g(letzte); return { art: 'verdeckt', m: letzte, i: x.i, titel: `${x.ich} hat gespielt.`, zeile: `gegen ${knapp(letzte.p[1 - x.i])}` }; }
    const frisch = letzte && now - letzte.t < 12 * STD;
    if (frisch) { const x = g(letzte); return { art: 'ergebnis', m: letzte, i: x.i, titel: ergebnisSatz(letzte, x.i), zeile: `gegen ${knapp(letzte.p[1 - x.i])}`, kommt }; }
    if (kommt) { const x = g(kommt); return { art: 'kommt', m: kommt, i: x.i, titel: `${x.ich} spielt ${wann(kommt.t, now, kommt.offen)}.`, zeile: `gegen ${knapp(x.du)}` }; }
    const top = amTag(spiele, heute).filter(m => m.st !== 'aus').sort((a, b) => wert(z, b) - wert(z, a))[0];
    if (top) { const p = paarung(z, top, now, spiele).map(knapp);
      return { art: top.st === 'live' ? 'top-live' : 'top', m: top, i: 0, titel: top.st === 'live' ? `${p[0]} gegen ${p[1]} läuft gerade.` : `${p[0]} gegen ${p[1]} ${wann(top.t, now, top.offen)}.`, zeile: '' }; }
    const s = naechsteTurniere(teile(now).tag)[0];
    if (!s) return { art: 'pause', titel: 'Die Saison ist vorbei.', zeile: 'Der Kalender 2028 folgt.' };
    const n = tageZwischen(teile(now).tag, s.von);
    if (n <= 0 && !s.feed) return { art: 'pause', s, titel: `${s.name} läuft.`, zeile: `Bis ${langDatum(s.bis)} in ${s.ort}. Einzelne Spiele liefert unsere Quelle für dieses Turnier nicht.` };
    if (n <= 0) return { art: 'pause', s, titel: 'Gerade steht kein Spiel fest.', zeile: `${s.name} läuft bis ${langDatum(s.bis)}. Sobald die nächsten Spiele angesetzt sind, stehen sie hier.` };
    return { art: 'pause', s, tage: n, titel: amTag(spiele, tvTag(now)).length ? 'Für heute ist Schluss.' : 'Heute ist spielfrei.', zeile: `${n === 1 ? 'Morgen' : `Am ${wochentag(s.von)}, ${langDatum(s.von)},`} geht es weiter: ${s.name}${s.ort !== s.name ? ` in ${s.ort}` : ''}.` };
  }
  const belagJetzt = (z, now, spiele) => {
    const a = antwort(z, now, spiele);
    if (a.m) return a.m.tu.belag;
    const h = amTag(spiele, tvTag(now))[0];
    return h ? h.tu.belag : (naechsteTurniere(teile(now).tag)[0] || { belag: 'hart' }).belag;
  };

  function vorleseText(z, now, spiele) {
    const a = antwort(z, now, spiele), l = [a.titel];
    if (a.art === 'verdeckt') l.push(`Das Spiel ${a.zeile} war ${wann(a.m.t, now)}. Das Ergebnis ist noch verdeckt.`);
    else if (a.zeile) l.push(a.m ? `Es geht ${a.zeile}.` : a.zeile);
    if (a.art === 'live' || a.art === 'top-live') l.push(zu(z, a.m, now) ? 'Der Spielstand ist verdeckt.' : `${standSatz(a.m, a.i).replace(/(\d):(\d)/g, '$1 zu $2')}`);
    if (a.m && a.m.st !== 'aus') l.push(`${a.m.tu.name}, ${a.m.runde}. ${empfang(a.m.tu.tv, z.dienste).text}.`);
    const rest = wichtige(z, amTag(spiele, tvTag(now)), now, spiele).filter(m => m !== a.m && m.st === 'vor').slice(0, 3);
    if (rest.length) l.push('Außerdem: ' + rest.map(m => { const p = paarung(z, m, now, spiele); return `${knapp(p[0])} gegen ${knapp(p[1])} ${wann(m.t, now, m.offen)}`; }).join('. ') + '.');
    return l.join(' ').replace(/\.\./g, '.').replace(/(\d+):00 Uhr/g, '$1 Uhr').replace(/(\d+):(\d\d) Uhr/g, '$1 Uhr $2');
  }

  /* ---------- Kalendereintrag ---------- */
  function ics(m, sender) {
    const z = t => new Date(t).toISOString().replace(/[-:]|\.\d{3}/g, '');
    const e = s => String(s).replace(/([\\;,])/g, '\\$1');
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Aufschlag//DE', 'BEGIN:VEVENT', `UID:${m.id}@aufschlag`, `DTSTAMP:${z(Date.now())}`, `DTSTART:${z(m.t)}`, `DTEND:${z(m.t + 2.5 * STD)}`,
      `SUMMARY:${e(`Tennis: ${m.p.map(knapp).join(' gegen ')}`)}`, `DESCRIPTION:${e(`${m.tu.name}, ${m.runde}. ${sender}`)}`,
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'DESCRIPTION:Tennis', 'TRIGGER:-PT15M', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  }

  root.Kern = { STD, TAG, teile, tvTag, plusTage, tageZwischen, uhr, wochentag, langDatum, datum, tagName, wann, inZeit, land, kurz, knapp, turnierVon, lies, liesRang, merkeNamen, ladeSpiele, ladeRang,
    empfang, saetze, satzstand, gewonnen, sieger, satzText, ergebnisSatz, standSatz, folge, nochVerdeckt, STANDARD, ausAlterApp, packe, packeAus, istLiebling, lieblingIn, verdeckt, zu, paarung, wert, amTag, wichtige, naechstes, naechsteTurniere, antwort, belagJetzt, vorleseText, ics };
})(typeof window !== 'undefined' ? window : globalThis);
