/* Entwurf B „Das Programm“: Tennis wie in der Fernsehzeitschrift, nach Uhrzeit, mit Textmarker. */
(function () {
  const A = window.App, K = window.Kern, D = window.Daten, { esc, zeichen, knopf } = A;
  const breit = matchMedia('(min-width: 60rem)');
  const empf = A.empf;
  const strich = '<svg class="strich" viewBox="0 0 300 40" preserveAspectRatio="none" aria-hidden="true"><path d="M3 9C60 3 190 5 297 4l-3 11c4 6 0 13 2 21-90-3-200 3-291 0 3-9-3-16 1-24z"/></svg>';
  const markiert = m => m.id in A.z.gemerkt;
  const kanal = m => { const e = empf(m); return `<span class="kanal ${e.kann}">${e.kann === 'ja' ? zeichen('haken') : ''}<span>${e.kann === 'nein' ? 'nur ' : e.kann === 'vielleicht' ? 'vielleicht ' : ''}${esc(e.sender)}</span></span>`; };
  const anstreichen = (m, c = 'knopf stift', kk) => { const an = markiert(m); return knopf('merken', `${zeichen(an ? 'haken' : 'stift')}${an ? 'Angestrichen' : 'Anstreichen'}`, { c, id: m.id, an, kk }); };
  const erinnern = m => A.erinnern(m, ['stift', 'Anstreichen', 'Angestrichen'], 'knopf voll', 'knopf', 'knopf an');
  const paare = m => { const now = A.now(); return { zu: K.zu(A.z, m, now), p: K.paarung(A.z, m, now, A.spiele) }; };

  // Ergebnistafel: zwei Zeilen, ein Satz je Spalte.
  function tafel(m) {
    const { zu, p } = paare(m), s = zu ? [] : K.saetze(m), sg = zu ? -1 : K.sieger(m);
    return s.length ? `<table class="tafel"><caption class="nur-ton">Spielstand nach Sätzen</caption><thead><tr><td></td>${s.map((x, n) => `<th scope="col">${n + 1}. Satz</th>`).join('')}</tr></thead><tbody>${K.folge(A.z, p).map(i => `<tr class="${sg === i ? 'sieg' : ''}"><th scope="row">${esc(K.knapp(p[i]))}</th>${s.map((x, n) => `<td class="${K.gewonnen(x[i], x[1 - i]) ? 'gew' : ''}${m.st === 'live' && n === s.length - 1 && !K.gewonnen(...x) && !K.gewonnen(x[1], x[0]) ? ' jetzt' : ''}">${x[i][0]}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
  }
  function eintrag(m, kurz) {
    const { zu, p } = paare(m), aus = m.st === 'aus', sg = zu || K.lieblingIn(A.z, m) >= 0 ? -1 : K.sieger(m), [x, y] = sg < 0 ? K.folge(A.z, p) : [sg, 1 - sg]; // ohne Liebling steht der Sieger vorn, dann passen Satz und Zahlen
    kurz = kurz === true; // steht schon groß im Aufmacher
    const satz = aus ? (zu ? 'Ergebnis verdeckt' : K.ergebnisSatz(m)) : '';
    return `<li class="eintrag${markiert(m) ? ' an' : ''}${aus ? ' vorbei' : ''}"><p class="zeit">${m.offen ? 'offen' : K.uhr(m.t)}</p><div class="was">
      ${knopf('spiel', `<span class="titel">${markiert(m) ? strich : ''}<span>${esc(K.knapp(p[x]))} gegen ${esc(K.knapp(p[y]))}</span></span><span class="unter">${m.st === 'live' ? '<b class="live">Läuft</b> ' : ''}${esc(m.runde)}${aus ? `. ${esc(satz)}` : ''}${m.st === 'live' && !kurz ? `. ${zu ? 'Spielstand verdeckt.' : esc(K.standSatz(m, x))}` : ''}</span>`, { c: 'oeffnen', id: m.id })}
      ${kurz || m.st === 'live' ? '' : !zu && aus && !m.ende ? `<p class="saetze">${K.satzText(m, x)}</p>` : ''}
      <div class="fuss">${kurz && m.st !== 'vor' ? (aus ? '' : kanal(m)) : aus ? (zu ? A.zeigen(m, 'knopf stift') : '') : kanal(m) + (m.st === 'vor' || markiert(m) ? anstreichen(m) : '')}</div></div></li>`;
  }
  const TEIL = (h, t) => h < 6 ? `In der Nacht zu ${K.wochentag(K.teile(t).tag)}` : h < 12 ? 'Am Vormittag' : h < 18 ? 'Am Nachmittag' : 'Am Abend';
  function liste(l, oben) {
    const g = [];
    for (const m of l) { const t = m.offen ? 'Uhrzeit offen' : TEIL(K.teile(m.t).h, m.t), k = t + m.tu.name, x = g[g.length - 1]; x && x.k === k ? x.l.push(m) : g.push({ k, t, n: m.tu.name, l: [m] }); }
    return g.map(x => `<section class="block"><h3>${x.t}<span>${esc(x.n)}</span></h3><ul>${x.l.map(m => eintrag(m, m === oben)).join('')}</ul></section>`).join('');
  }

  const sprechen = () => A.kannSprechen ? knopf('sprich', `${zeichen(A.spricht ? 'stopp' : 'ton')}${A.spricht ? 'Stopp' : 'Vorlesen'}`, { c: 'knopf' }) : '';
  // Der Tipp: das Spiel, um das es heute geht.
  function tipp() {
    const a = A.antwort(), m = a.m, now = A.now();
    if (!m) return `<section class="tipp"><div class="foto"></div><div class="tipp-text"><h1>${esc(a.titel)}</h1><p class="lead">${esc(a.zeile)}</p><div class="tasten">${a.art === 'stoerung' ? knopf('neu', `${zeichen('neu')}Neu laden`, { c: 'knopf voll' }) : ''}${sprechen()}</div></div></section>`;
    const { zu, p } = paare(m), aus = m.st === 'aus', h = a.art === 'ergebnis' ? a.titel : `${K.knapp(p[a.i])} gegen ${K.knapp(p[1 - a.i])}`, an = markiert(m);
    const marke = m.st === 'live' ? 'Läuft gerade' : a.art === 'verdeckt' ? 'Schon gespielt' : aus ? '' : K.wann(m.t, now, m.offen).replace(/^./, c => c.toUpperCase());
    return `<section class="tipp"><div class="foto"></div><div class="tipp-text"><h1>${esc(h)}</h1>${marke ? `<p class="marker${an ? ' an' : ''}">${an ? strich : ''}<span>${esc(marke)}</span></p>` : ''}
      <p class="lead">${esc(m.runde)}, ${esc(m.tu.name)}</p>${m.st === 'live' && !zu ? `<p class="lead stark">${esc(K.standSatz(m, a.i))}</p>` : ''}${m.st === 'vor' ? '' : tafel(m)}${aus ? '' : `<p class="tv ${empf(m).kann}">${zeichen('fernseher')}<span>${esc(empf(m).text)}</span></p>`}
      <div class="tasten">${zu ? A.zeigen(m, 'knopf voll', 'tipp') : m.st === 'vor' ? erinnern(m) : ''}${knopf('spiel', 'Mehr zum Spiel', { c: 'knopf', id: m.id, kk: 'tipp' })}${sprechen()}</div></div></section>`;
  }

  function tagSpalte(n) {
    const now = A.now(), tag = K.plusTage(K.tvTag(now), n), l = K.amTag(A.spiele, tag), w = K.wichtige(A.z, l, now, A.spiele), sicht = A.alle ? l : w.length ? w : l.slice(0, 8);
    return `<div class="spalte"><h2>${K.tagName(tag, now)}<span>${n >= -1 && n <= 1 ? K.wochentag(tag) + ', ' : ''}${K.langDatum(tag)}</span></h2>
      ${l.length ? liste(sicht, n === 0 ? A.antwort().m : null) : `<p class="nichts">${esc(A.leerTag(tag, n, tvJahr))}</p>`}
      ${l.length > sicht.length || (A.alle && w.length && w.length < l.length) ? knopf('alle', A.alle ? 'Nur die wichtigen zeigen' : `Alle ${l.length} Spiele zeigen`, { c: 'knopf breit', kk: n }) : ''}</div>`;
  }
  function programm() {
    const now = A.now(), h = K.tvTag(now), leer = !A.spiele.length;
    const strip = breit.matches ? '' : `<div class="tagleiste" role="group" aria-label="Tag">${[-1, 0, 1, 2, 3].map(n => { const t = K.plusTage(h, n); return knopf('tag', `<span>${n === 0 ? 'Heute' : K.datum(t, { weekday: 'short' }).replace('.', '')}</span> <b>${+t.slice(8)}</b>`, { c: 'tagknopf', id: n, an: A.tag === n }); }).join('')}</div>`;
    return `${tipp()}<div class="programm">${strip}<div class="spalten">${breit.matches ? [-1, 0, 1].map(tagSpalte).join('') : tagSpalte(A.tag)}</div>
      ${leer ? `<section class="vorschau"><h2>Vorschau</h2><ul class="jahrliste">${K.naechsteTurniere(K.teile(now).tag).slice(0, 4).map(turnier).join('')}</ul></section>` : ''}
      <section class="schmal"><h2>Deine Lieblinge</h2>${A.z.lieblinge.length ? `<ul class="zeilen">${A.z.lieblinge.map(l => person(l[0], l[1], l[2], null)).join('')}</ul>` : knopf('tab', `${zeichen('plus')}Aus der Rangliste wählen`, { id: 'rang', kk: 'p' })}</section>
      ${A.frage('knopf')}<div>${A.lexikon('knopf')}</div>
      <p class="stand">${esc(A.standText())}${knopf('neu', 'Neu laden', { c: 'text' })}</p></div>`;
  }

  const mitTag = l => { let t = ''; return `<ul>${l.map(m => { const x = A.tagZeile(m), k = x !== t ? `<li class="tagzeile">${x}</li>` : ''; t = x; return k + eintrag(m); }).join('')}</ul>`; };
  function angestrichen() {
    const now = A.now(), g = A.spiele.filter(m => markiert(m) && (m.st !== 'aus' || now - m.t < 48 * K.STD)), f = A.spiele.filter(m => !markiert(m) && m.st !== 'aus' && K.lieblingIn(A.z, m) >= 0 && !K.paarung(A.z, m, now, A.spiele).some(p => p.offen));
    return `<h1>Angestrichen</h1>${g.length ? mitTag(g) : `<p class="lead">Noch nichts angestrichen. Tippe im Programm bei einem Spiel auf „Anstreichen“, dann steht es hier.</p>`}
      ${f.length ? `<section><h2>Spiele deiner Lieblinge</h2>${mitTag(f)}</section>` : ''}
      <section><h2>Deine Lieblinge</h2><ul class="zeilen">${A.z.lieblinge.map(l => person(l[0], l[1], l[2], null)).join('')}</ul>${knopf('tab', `${zeichen('plus')}Aus der Rangliste wählen`, { c: 'knopf', id: 'rang', kk: 'w' })}</section>`;
  }
  function person(id, n, tour, land) {
    const p = A.platz(id), x = K.naechstes(A.z, A.now(), A.spiele, id);
    return `<li>${knopf('spieler', `<span class="wer"><b>${esc(n)}</b><span>${land != null ? esc(land) : esc(A.was(id))}</span></span>${p ? `<span class="rang">Weltrang <b>${p.platz}</b></span>` : ''}${zeichen('weiter')}`, { c: 'person', id, n, tour })}</li>`;
  }

  function rang() {
    const r = A.rangZeilen();
    return `<h1>Rangliste</h1><div class="wahl" role="group" aria-label="Tour">${[['atp', 'Herren'], ['wta', 'Damen']].map(([k, n]) => knopf('tour', n, { c: 'teil', id: k, an: A.tour === k })).join('')}</div>
      <div class="filter"><label class="suche">${zeichen('lupe')}<span class="nur-ton">Name suchen</span><input id="suche" data-k="suche" type="search" placeholder="Name suchen" value="${esc(A.suche)}" autocomplete="off" autocorrect="off" enterkeyhint="search"></label>${knopf('deutsche', 'Nur Deutsche', { c: 'knopf schalt', an: A.nurDe })}</div>
      ${r.aehnlich ? `<p class="lead">„${esc(A.suche)}“ steht nicht in der Liste. Ähnlich klingt:</p>` : ''}${r.sicht.length ? `<ol class="rangliste">${r.sicht.map(x => { const f = K.istLiebling(A.z, x[3]); return `<li>${knopf('spieler', `<b class="nr">${x[0]}</b><span class="wer"><b class="titel"><span>${esc(x[4])}</span></b><span>${A.suche.trim() ? A.TOUR[x[7]] + ', ' : ''}${esc(x[5])}${x[2] ? `, ${x[2].toLocaleString('de-DE')} Punkte` : ''}</span></span><span class="bew">${A.bewegung(x[0], x[1])}</span>`, { c: 'rz', id: x[3], n: x[4], tour: x[7] })}${knopf('liebling', `${zeichen('herz')}<span>Liebling</span>`, { c: 'merk', id: x[3], n: x[4], tour: x[7], an: f, label: `Liebling: ${x[4]}` })}</li>`; }).join('')}</ol>` : `<p class="lead">Niemand mit „${esc(A.suche)}“ unter den ersten 150.</p>${knopf('leeren', 'Suche leeren')}`}
      ${r.mehr ? knopf('mehr', 'Alle 150 zeigen', { c: 'knopf breit' }) : ''}
      <p class="stand">${A.rangStand()} ${knopf('woerter', 'Wie die Rangliste funktioniert', { c: 'text', id: 'Weltrangliste' })}</p>`;
  }

  const spanne = s => { const m = t => K.datum(t, { month: 'short' }).replace('.', ''); return s.von.slice(5, 7) === s.bis.slice(5, 7) ? `<b>${+s.von.slice(8)}.–${+s.bis.slice(8)}.</b><span>${m(s.von)}</span>` : `<b>${+s.von.slice(8)}. ${m(s.von)}</b><span>bis ${+s.bis.slice(8)}. ${m(s.bis)}</span>`; };
  const tvJahr = A.tvJahr;
  const BEL = { hart: 'Hartplatz', sand: 'Sand', rasen: 'Rasen', nacht: 'Hartplatz' };
  function turnier(s) {
    const h = K.teile(A.now()).tag, da = s.von <= h && s.bis >= h, x = K.tageZwischen(h, s.von), si = D.SIEGER_2026[s.id], offen = D.TV[s.tv].offen;
    return `<li class="turnier${s.slam ? ' gross' : ''}"><p class="spanne">${spanne(s)}</p><div><h3>${esc(s.name)}${da ? ' <span class="live">Läuft</span>' : x > 0 && x < 60 ? ` <span class="bald">in ${x} ${x === 1 ? 'Tag' : 'Tagen'}</span>` : ''}</h3>
      <p>${s.ort === s.name ? '' : `${esc(s.ort)}, `}<span class="belag" data-b="${s.art ? '' : s.belag}">${s.art || BEL[s.belag]}</span></p><p class="tv">${zeichen('fernseher')}<span>${tvJahr(s)}</span></p>
      ${s.slam ? `<details><summary>Zeiten und Titelverteidiger</summary><p>${s.zeiten}</p><p>${s.finale}</p><p>2026 gewannen ${si[1]} und ${si[0]}.</p>${offen ? `<p>${offen}</p>` : ''}</details>` : offen ? `<p class="klein">${offen}</p>` : ''}</div></li>`;
  }
  function jahr() {
    const alle = K.naechsteTurniere(K.teile(A.now()).tag), f = A.alle ? alle : alle.filter(s => s.slam || s.de); let mon = '';
    return `<h1>Tennisjahr 2027</h1><div class="wahl" role="group" aria-label="Auswahl">${knopf('alle', 'Die großen vier und Deutschland', { c: 'teil', an: !A.alle, kk: 1 })}${knopf('alle', 'Alle Turniere', { c: 'teil', an: A.alle, kk: 2 })}</div>
      <ul class="jahrliste">${f.map(s => { const m = K.datum(s.von, { month: 'long' }), k = m !== mon ? `<li class="monat"><h2>${m}</h2></li>` : ''; mon = m; return k + turnier(s); }).join('')}</ul><p class="stand">Termine Stand Dezember 2026, Sender Stand ${D.STAND_TV}.</p>`;
  }

  function spielSeite(s) {
    const m = A.spiel(s.id), now = A.now();
    if (!m) return '<h1>Nicht mehr im Programm</h1><p class="lead">Dieses Spiel liegt zu weit zurück.</p>';
    const { zu, p } = paare(m), e = empf(m), bald = K.inZeit(m.t, now), wann = m.st === 'live' ? 'Läuft gerade' : K.wann(m.t, now, m.offen).replace(/^./, c => c.toUpperCase());
    return `<h1>${K.folge(A.z, p).map(i => esc(K.knapp(p[i]))).join(' gegen ')}</h1><p class="marker${markiert(m) ? ' an' : ''}">${markiert(m) ? strich : ''}<span>${esc(wann)}</span></p>
      <p class="lead">${esc(m.runde)}, ${esc(m.tu.name)}${m.offen ? '. Die Uhrzeit steht noch nicht fest.' : m.st === 'vor' && bald ? `. Beginn ${bald}.` : ''}</p>
      ${m.st === 'live' && !zu ? `<p class="lead stark">${esc(K.standSatz(m, K.folge(A.z, p)[0]))}</p>` : ''}${tafel(m)}${!zu && m.st === 'aus' ? `<p class="lead">${esc(K.ergebnisSatz(m))}</p>` : ''}
      <div class="tasten">${zu ? A.zeigen(m, 'knopf voll', 'tipp') : m.st === 'vor' ? erinnern(m) : ''}</div>
      ${m.st === 'aus' ? '' : `<section><h2>Im Fernsehen</h2><p class="tv ${e.kann}">${zeichen('fernseher')}<span>${esc(e.text)}</span></p>${e.offen ? `<p class="klein">${e.offen}</p>` : ''}${knopf('einstellungen', 'Ändern, was du empfangen kannst', { c: 'text', kk: 'tv' })}</section>`}
      <section><h2>Wer spielt</h2><ul class="zeilen">${K.folge(A.z, p).map(i => p[i]).filter(x => !x.offen).map(x => person(x.id, x.n, m.tour, `${x.land}${x.setz ? `, gesetzt an ${x.setz}` : ''}`)).join('')}</ul></section>
      <section><h2>Kurz erklärt</h2><div class="woerter">${A.hilfen(m).map(([w, t]) => `<details><summary>${w}</summary><p>${t}</p></details>`).join('')}</div></section>`;
  }
  function spielerSeite(s) {
    const p = A.platz(s.id), f = K.istLiebling(A.z, s.id), l = A.spiele.filter(m => m.p.some(x => x.id === s.id)), geheim = K.nochVerdeckt(A.z, A.now(), A.spiele, s.id), vor = geheim ? [] : l.filter(m => m.st !== 'aus'), aus = l.filter(m => m.st === 'aus').reverse();
    return `<h1>${esc(s.n)}</h1><p class="lead">${esc(p ? p.land : (l[0] ? l[0].p.find(x => x.id === s.id).land : ''))}</p>
      ${p ? `<p class="grosszahl"><b>${p.platz}</b><span>Platz der Weltrangliste${p.punkte ? `<br>${p.punkte.toLocaleString('de-DE')} Punkte` : `<br>Stand ${K.langDatum(D.RANG_ZUSATZ.stand)}`}</span></p>` : '<p>Zurzeit nicht unter den ersten 150 der Weltrangliste.</p>'}
      <div class="tasten">${knopf('liebling', `${zeichen('herz')}${f ? 'Ist ein Liebling' : 'Zu den Lieblingen'}`, { c: f ? 'knopf voll' : 'knopf', id: s.id, n: s.n, tour: s.tour, an: f })}</div>
      <section><h2>Nächstes Spiel</h2>${vor.length ? mitTag(vor.slice(0, 2)) : geheim ? '<p>Das letzte Ergebnis ist noch verdeckt. Deck es unten auf, dann steht hier, wie es weitergeht.</p>' : '<p>Zurzeit ist kein Spiel angesetzt.</p>'}</section>
      ${aus.length ? `<section><h2>Zuletzt</h2>${mitTag(aus.slice(0, 5))}</section>` : ''}`;
  }

  const TABS = [['programm', 'Programm', 'liste'], ['meine', 'Angestrichen', 'stift'], ['rang', 'Rangliste', 'pokal'], ['jahr', 'Turniere', 'kalender']];
  breit.addEventListener('change', () => A.zeichne());
  A.start({
    worte: { da: 'Angestrichen. Du findest das Spiel unter „Angestrichen“.', weg: 'Nicht mehr angestrichen.', merk: 'angestrichenen' },
    tabs: { programm: { sicht: programm }, meine: { sicht: angestrichen }, rang: { sicht: rang }, jahr: { sicht: jahr } },
    seiten: { spiel: spielSeite, spieler: spielerSeite, einstellungen: A.einstellungen, woerter: A.woerter },
    rahmen: inhalt => `<header class="kopf">${A.seite ? knopf('zurueck', `${zeichen('zurueck')}Zurück`, { c: 'zurueck' }) : `<p class="marke">Aufschlag</p><p class="ausgabe">${K.datum(K.teile(A.now()).tag, { weekday: 'long' })}<br>${K.langDatum(K.teile(A.now()).tag)}</p>`}${A.seite && A.seite.art === 'einstellungen' ? '' : knopf('einstellungen', `${zeichen('zahnrad')}<span>Einstellungen</span>`, { c: 'zahn' })}</header>
      <main data-inhalt class="s-${A.seite ? A.seite.art : A.tab}">${A.hinweisMoment()}${inhalt}</main>
      <nav aria-label="Bereiche">${TABS.map(([id, n, z]) => knopf('tab', `${zeichen(z)}<span>${n}</span>`, { c: `tab${!A.seite && A.tab === id ? ' da' : ''}`, id })).join('')}</nav>`,
  });
})();
