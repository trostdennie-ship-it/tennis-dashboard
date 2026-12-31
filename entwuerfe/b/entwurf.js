/* Entwurf B „Matchball“: ein schwarzer Ball mit leuchtender Naht, darunter Spielkarten wie auf der Anzeigetafel. */
(function () {
  const A = window.App, K = window.Kern, D = window.Daten, { esc, zeichen, knopf } = A;
  const breit = matchMedia('(min-width: 60rem)');
  const empf = A.empf;
  const gross1 = t => t.replace(/^./, c => c.toUpperCase());
  const flagge = p => p.offen ? '<i class="flagge offen" aria-hidden="true">?</i>' : A.flagge(p.land);
  const markiert = m => m.id in A.z.gemerkt;
  const erinnern = (m, voll) => A.erinnern(m, 'knopf haupt', 'knopf', voll);
  const paare = m => { const now = A.now(); return { zu: K.zu(A.z, m, now), p: K.paarung(A.z, m, now, A.spiele) }; };

  // Ergebnistafel: zwei Zeilen, ein Satz je Spalte.
  function tafel(m) {
    const { zu, p } = paare(m), s = zu ? [] : K.saetze(m), sg = zu ? -1 : K.sieger(m);
    return s.length ? `<table class="tafel"><caption class="nur-ton">Spielstand nach Sätzen</caption><thead><tr><td></td>${s.map((x, n) => `<th scope="col">${n + 1}<span class="nur-ton">. Satz</span></th>`).join('')}</tr></thead><tbody>${K.folge(A.z, p).map(i => `<tr class="${sg === i ? 'sieg' : ''}"><th scope="row"><span>${flagge(p[i])}<span>${esc(K.knapp(p[i]))}</span></span></th>${s.map((x, n) => `<td class="${K.gewonnen(x[i], x[1 - i]) ? 'gew' : ''}${m.st === 'live' && n === s.length - 1 && !K.gewonnen(...x) && !K.gewonnen(x[1], x[0]) ? ' jetzt' : ''}">${x[i][0]}</td>`).join('')}</tr>`).join('')}</tbody></table>` : '';
  }
  // Eine Karte je Spiel: Uhrzeit, zwei Seiten mit Sätzen, Sender, Merken.
  function eintrag(m) {
    const { zu, p } = paare(m), aus = m.st === 'aus', sz = zu ? [] : K.saetze(m), sg = zu ? -1 : K.sieger(m), h = K.teile(m.t).h;
    const seite = i => `<span class="n${sg === i ? ' sieg' : ''}">${flagge(p[i])}<span>${esc(K.knapp(p[i]))}</span><span class="s">${sz.map(x => `<i class="${K.gewonnen(x[i], x[1 - i]) ? 'gew' : ''}">${x[i][0]}</i>`).join('')}</span></span>`;
    const satz = aus ? (zu ? 'Ergebnis verdeckt.' : K.ergebnisSatz(m)) : m.st === 'live' ? (zu ? 'Spielstand verdeckt.' : K.standSatz(m, K.folge(A.z, p)[0])) : '';
    return `<li class="karte${markiert(m) ? ' an' : ''}">${knopf('spiel', `<span class="wann">${m.st === 'live' ? '<b class="live">Läuft</b>' : m.offen ? '<b>Zeit offen</b>' : `<b>${K.uhr(m.t)}</b> ${aus ? 'vorbei' : h < 6 ? 'nachts' : 'Uhr'}`}<span class="runde">${esc(m.runde)}</span></span>${K.folge(A.z, p).map(seite).join('')}${satz ? `<span class="unter">${esc(satz)}</span>` : ''}`, { c: 'oeffnen', id: m.id })}
      ${aus && !zu ? '' : `<div class="fuss">${aus ? A.zeigen(m, 'knopf klein') : A.kanal(m) + (m.st === 'vor' || markiert(m) ? A.glocke(m, 'knopf klein', 'knopf klein an') : '')}</div>`}</li>`;
  }
  const TEIL = (h, t) => h < 6 ? `In der Nacht zu ${K.wochentag(K.teile(t).tag)}` : h < 12 ? 'Am Vormittag' : h < 18 ? 'Am Nachmittag' : 'Am Abend';
  function liste(l) {
    const g = [];
    for (const m of l) { const t = m.offen ? 'Uhrzeit offen' : TEIL(K.teile(m.t).h, m.t), k = t + m.tu.name, x = g[g.length - 1]; x && x.k === k ? x.l.push(m) : g.push({ k, t, n: m.tu.name, l: [m] }); }
    return g.map(x => `<section class="block"><h3>${x.t}<span>${esc(x.n)}</span></h3><ul class="karten">${x.l.map(m => eintrag(m)).join('')}</ul></section>`).join('');
  }

  const sprechen = () => A.kannSprechen ? knopf('sprich', `${zeichen(A.spricht ? 'stopp' : 'ton')}${A.spricht ? 'Stopp' : 'Vorlesen'}`, { c: 'knopf' }) : '';
  // Oben steht das eine Spiel, um das es heute geht. Rechts der Ball.
  function tipp() {
    const a = A.antwort(), m = a.m, now = A.now(), x = A.zerlege(a.titel);
    const h1 = `<h1>${x ? `<span>${esc(x.vor)}</span> <span class="zahl"><b>${x.zahl}</b> ${esc(x.nach.replace(/\.$/, ''))}</span>` : esc(a.titel)}</h1>`;
    if (!m) return `<section class="tipp">${h1}${a.tage ? `<p class="tage"><b>${a.tage}</b> ${a.tage === 1 ? 'Tag' : 'Tage'}<br>bis ${esc(a.s.name)}</p>` : ''}<p class="lead">${esc(a.zeile)}</p><div class="tasten">${a.art === 'stoerung' ? knopf('neu', `${zeichen('neu')}Neu laden`, { c: 'knopf haupt' }) : ''}${sprechen()}</div></section>`;
    const { zu } = paare(m), aus = m.st === 'aus', bald = m.st === 'vor' && !m.offen ? K.inZeit(m.t, now) : '', w = A.wecker(m);
    return `<section class="tipp">${h1}<p class="lead">${a.zeile ? `${esc(a.zeile)}<br>` : ''}${esc(m.runde)}, ${esc(m.tu.name)}${a.weiter ? `<br>${esc(K.knapp(m.p[a.i]))} ${a.weiter}.` : ''}</p>
      <div class="tasten">${w ? `<p class="bald ganzbreit"><span>${w[0]}</span> ${w[1]}</p>` : ''}${zu ? A.zeigen(m, 'knopf', 'tipp') + `<p class="bald"><span>${aus ? 'Ergebnis' : 'Spielstand'}</span> ist verdeckt</p>` : m.st === 'vor' ? erinnern(m) : ''}${!w && bald ? `<p class="bald">${bald}</p>` : ''}</div>
      ${m.st === 'vor' ? '' : tafel(m) + A.wieder(m, 'knopf')}${a.satz ? `<p class="stark">${esc(a.satz)}</p>` : ''}
      ${aus ? '' : `<p class="tv ${empf(m).kann}">${zeichen('fernseher')}${A.sender(m)}</p>`}
      <div class="tasten">${knopf('spiel', 'Mehr zum Spiel', { c: 'knopf', id: m.id, kk: 'tipp' })}${sprechen()}</div></section>`;
  }

  function tagSpalte(n) {
    const now = A.now(), tag = K.plusTage(K.tvTag(now), n), l = K.amTag(A.spiele, tag), w = K.wichtige(A.z, l, now, A.spiele), oben = n === 0 && !A.alle ? A.antwort().m : null, wahl = A.alle ? l : w.length ? w : l.slice(0, 8), rest = wahl.filter(m => m !== oben), sicht = rest.length ? rest : wahl, // Was oben steht, steht nicht noch einmal in der Liste.
      vor = sicht.filter(m => m.st !== 'aus'), war = sicht.filter(m => m.st === 'aus');
    return `<div class="spalte"><h2>${oben && rest.length ? 'Außerdem heute' : K.tagName(tag, now)}<span>${n >= -1 && n <= 1 ? K.wochentag(tag) + ', ' : ''}${K.langDatum(tag)}</span></h2>
      ${l.length ? (vor.length && n === 0 ? liste(vor) + (war.length ? `<details class="war"><summary>Schon gespielt, ${war.length} ${war.length === 1 ? 'Spiel' : 'Spiele'}</summary>${liste(war)}</details>` : '') : liste(sicht)) : `<p class="nichts">${esc(A.leerTag(tag, n, tvJahr))}</p>`}
      ${l.length > wahl.length || (A.alle && w.length && w.length < l.length) ? knopf('alle', A.alle ? 'Nur die wichtigen zeigen' : `Alle ${l.length} Spiele zeigen`, { c: 'knopf breit', kk: n }) : ''}</div>`;
  }
  function programm() {
    const now = A.now(), h = K.tvTag(now), leer = !A.spiele.length;
    const strip = breit.matches ? '' : `<div class="tagleiste" role="group" aria-label="Tag">${[-1, 0, 1, 2, 3].map(n => { const t = K.plusTage(h, n); return knopf('tag', `<span>${n === 0 ? 'Heute' : K.datum(t, { weekday: 'short' }).replace('.', '')}</span> <b>${+t.slice(8)}</b><i class="nur-ton">, ${K.langDatum(t)}</i>`, { c: 'tagknopf', id: n, an: A.tag === n }); }).join('')}</div>`;
    const lieb = `<section class="lieb"><h2>Meine Lieblinge</h2>${A.z.lieblinge.length ? `<ul class="spieler">${A.z.lieblinge.map(l => person(l[0], l[1], l[2], null)).join('')}</ul>` : knopf('tab', `${zeichen('lupe')}Spieler suchen`, { id: 'rang', kk: 'p' })}</section>`;
    return `${tipp()}<div class="programm">${lieb}${strip}<div class="spalten">${breit.matches ? [-1, 0, 1].map(tagSpalte).join('') : tagSpalte(A.tag)}</div>
      ${leer ? `<section class="vorschau"><h2>Vorschau</h2><ul class="jahrliste">${K.naechsteTurniere(K.teile(now).tag).slice(0, 4).map(turnier).join('')}</ul></section>` : ''}
      ${A.frage('knopf')}<div class="tasten">${A.lexikon('knopf')}${knopf('einstellungen', `${zeichen('zahnrad')}Schrift und Einstellungen`, { c: 'knopf', kk: 'unten' })}</div>
      <p class="stand">${esc(A.standText())}${knopf('neu', 'Neu laden', { c: 'text' })}</p></div>`;
  }

  const mitTag = l => { let t = ''; return `<ul class="karten">${l.map(m => { const x = A.tagZeile(m), k = x !== t ? `<li class="tagzeile">${x}</li>` : ''; t = x; return k + eintrag(m); }).join('')}</ul>`; };
  function angestrichen() {
    const now = A.now(), g = A.spiele.filter(m => markiert(m) && (m.st !== 'aus' || now - m.t < 48 * K.STD)), f = A.spiele.filter(m => !markiert(m) && m.st !== 'aus' && K.lieblingIn(A.z, m) >= 0 && !K.paarung(A.z, m, now, A.spiele).some(p => p.offen)), z = A.spiele.filter(m => !markiert(m) && m.st === 'aus' && K.lieblingIn(A.z, m) >= 0 && now - m.t < 72 * K.STD).reverse();
    return `<h1>Lieblinge</h1>${g.length ? `<h2 class="erst">Gemerkte Spiele</h2>${mitTag(g)}` : f.length || z.length ? '' : `<p class="lead">Noch kein Spiel gemerkt. Tippe bei einem Spiel auf „Erinnern“, dann steht es hier.</p>`}
      ${f.length ? `<section><h2>Nächste Spiele</h2>${mitTag(f)}</section>` : ''}
      ${z.length ? `<section><h2>Zuletzt gespielt</h2>${mitTag(z)}</section>` : ''}
      <section><h2>Alle Lieblinge</h2><ul class="spieler">${A.z.lieblinge.map(l => person(l[0], l[1], l[2], null)).join('')}</ul>${knopf('tab', `${zeichen('lupe')}Spieler suchen`, { c: 'knopf', id: 'rang', kk: 'w' })}</section>`;
  }
  function person(id, n, tour, land) {
    const p = A.platz(id);
    const l = p ? p.land : land || '';
    return `<li>${knopf('spieler', `${l ? A.flagge(l) : zeichen('herz')}<span class="wer"><b>${esc(n)}</b><span>${esc(land != null ? land : A.was(id))}</span></span>${p ? `<span class="rang"><span>Weltrang</span> <b>${p.platz}</b></span>` : ''}`, { c: 'person', id, n, tour })}</li>`;
  }

  function rang() {
    const r = A.rangZeilen();
    return `<h1>Rangliste</h1><div class="wahl" role="group" aria-label="Tour">${[['atp', 'Herren'], ['wta', 'Damen']].map(([k, n]) => knopf('tour', n, { c: 'teil', id: k, an: A.tour === k })).join('')}</div>
      <div class="filter"><label class="suche">${zeichen('lupe')}<span class="nur-ton">Name suchen</span><input id="suche" data-k="suche" type="search" placeholder="Name suchen" value="${esc(A.suche)}" autocomplete="off" autocorrect="off" enterkeyhint="search"></label>${knopf('deutsche', 'Nur Deutsche', { c: 'knopf schalt', an: A.nurDe })}</div>
      ${r.aehnlich ? `<p class="lead">„${esc(A.suche)}“ steht nicht in der Liste. Ähnlich klingt:</p>` : ''}${r.sicht.length ? `<ol class="rangliste">${r.sicht.map(x => { const f = K.istLiebling(A.z, x[3]); return `<li>${knopf('spieler', `<b class="nr">${x[0]}</b>${A.flagge(x[5])}<span class="wer"><b>${esc(x[4])}</b><span>${A.suche.trim() ? A.TOUR[x[7]] + ', ' : ''}${esc(x[5])}${A.punkte(x[2])}</span></span><span class="bew">${A.bewegung(x[0], x[1])}</span>`, { c: 'rz', id: x[3], n: x[4], tour: x[7] })}${knopf('liebling', `${zeichen('herz')}<span>Liebling</span>`, { c: 'merk', id: x[3], n: x[4], tour: x[7], an: f, label: `Liebling: ${x[4]}` })}</li>`; }).join('')}</ol>` : `${A.niemand()}${knopf('leeren', 'Suche leeren')}`}
      ${r.mehr ? knopf('mehr', 'Alle 150 zeigen', { c: 'knopf breit' }) : ''}
      <p class="stand">${A.rangStand()} ${knopf('woerter', 'Wie die Rangliste funktioniert', { c: 'text', id: 'Weltrangliste' })}</p>`;
  }

  const spanne = s => { const m = t => K.datum(t, { month: 'short' }).replace('.', ''); return s.von.slice(5, 7) === s.bis.slice(5, 7) ? `<b>${+s.von.slice(8)}.–${+s.bis.slice(8)}.</b><span>${m(s.von)}</span>` : `<b>${+s.von.slice(8)}. ${m(s.von)}</b><span>bis ${+s.bis.slice(8)}. ${m(s.bis)}</span>`; };
  const tvJahr = A.tvJahr;
  const BEL = { hart: 'Hartplatz', sand: 'Sand', rasen: 'Rasen', nacht: 'Hartplatz' };
  function turnier(s) {
    const h = K.teile(A.now()).tag, da = s.von <= h && s.bis >= h, x = K.tageZwischen(h, s.von), si = D.SIEGER_2026[s.id], offen = D.TV[s.tv].offen;
    return `<li class="turnier" data-belag="${s.belag}"><p class="spanne">${spanne(s)}</p><div><h3>${esc(s.name)}${da ? ' <span class="live">Läuft</span>' : x > 0 && x < 60 ? ` <span class="bald">in ${x} ${x === 1 ? 'Tag' : 'Tagen'}</span>` : ''}</h3>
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
    const f = K.folge(A.z, p);
    return `<div class="tipp"><h1 class="duo"><span>${flagge(p[f[0]])}${esc(K.knapp(p[f[0]]))}</span> <small>gegen</small> <span>${flagge(p[f[1]])}${esc(K.knapp(p[f[1]]))}</span></h1><p class="lead">${esc(m.runde)}, ${esc(m.tu.name)}</p>
      <p class="wannzeile"><b>${esc(wann)}${m.st === 'live' ? `, ${A.kopfStand()}` : ''}</b>${m.offen ? '<br>Die Uhrzeit steht noch nicht fest.' : m.st === 'vor' && bald ? `<br>Beginn ${bald}` : ''}</p>
      ${m.st === 'live' && !zu ? `<p class="stark">${esc(K.standSatz(m, f[0]))}</p>` : ''}${tafel(m)}${!zu && m.st === 'aus' ? `<p class="stark">${esc(K.ergebnisSatz(m))}</p>` : ''}
      <div class="tasten">${A.wecker(m) ? `<p class="bald ganzbreit"><span>${A.wecker(m)[0]}</span> ${A.wecker(m)[1]}</p>` : ''}${zu ? A.zeigen(m, 'knopf', 'tipp') + `<p class="bald"><span>${m.st === 'aus' ? 'Ergebnis' : 'Spielstand'}</span> ist verdeckt</p>` : m.st === 'vor' ? erinnern(m, true) : ''}${A.wieder(m, 'knopf')}</div></div>
      ${m.st === 'aus' ? '' : `<section><h2>Im Fernsehen</h2><p class="tv ${e.kann}">${zeichen('fernseher')}${A.sender(m)}</p>${e.offen ? `<p class="klein">${e.offen}</p>` : ''}${knopf('einstellungen', 'Ändern, was du empfangen kannst', { c: 'text', kk: 'tv' })}</section>`}
      <section><h2>Wer spielt</h2><ul class="spieler">${K.folge(A.z, p).map(i => p[i]).filter(x => !x.offen).map(x => person(x.id, x.n, m.tour, `${x.land}${x.setz ? `, gesetzt an ${x.setz}` : ''}`)).join('')}</ul></section>
      <section><h2>Kurz erklärt</h2><div class="woerter">${A.hilfen(m).map(([w, t]) => `<details><summary>${w}</summary><p>${t}</p></details>`).join('')}</div></section>`;
  }
  function spielerSeite(s) {
    const p = A.platz(s.id), f = K.istLiebling(A.z, s.id), l = A.spiele.filter(m => m.p.some(x => x.id === s.id)), geheim = K.nochVerdeckt(A.z, A.now(), A.spiele, s.id), vor = geheim ? [] : l.filter(m => m.st !== 'aus'), aus = l.filter(m => m.st === 'aus').reverse();
    return `<h1>${esc(s.n)}</h1><p class="lead mit-flagge">${(land => `${land ? A.flagge(land) : ''}${esc(land)}`)(p ? p.land : (l[0] ? l[0].p.find(x => x.id === s.id).land : ''))}</p>
      ${p ? `<p class="grosszahl"><b>${p.platz}</b><span>Platz der Weltrangliste${p.punkte ? `<br>${p.punkte.toLocaleString('de-DE')} Punkte` : `<br>Stand ${K.langDatum(D.RANG_ZUSATZ.stand)}`}</span></p>` : '<p>Zurzeit nicht unter den ersten 150 der Weltrangliste.</p>'}
      <div class="tasten">${knopf('liebling', `${zeichen('herz')}${f ? 'Ist ein Liebling' : 'Zu den Lieblingen'}`, { c: f ? 'knopf an' : 'knopf haupt', id: s.id, n: s.n, tour: s.tour, an: f })}</div>
      <section><h2>Nächstes Spiel</h2>${vor.length ? mitTag(vor.slice(0, 2)) : geheim ? '<p>Das letzte Ergebnis ist noch verdeckt. Deck es unten auf, dann steht hier, wie es weitergeht.</p>' : `<p>${esc(s.n)}: ${esc(A.was(s.id))}.</p>`}</section>
      ${aus.length ? `<section><h2>Zuletzt</h2>${mitTag(aus.slice(0, 5))}</section>` : ''}`;
  }

  const TABS = [['programm', 'Programm', 'liste'], ['meine', 'Lieblinge', 'herz'], ['rang', 'Rangliste', 'pokal'], ['jahr', 'Turniere', 'kalender']];
  breit.addEventListener('change', () => A.zeichne());
  A.start({
    worte: { da: 'Gemerkt. Du findest das Spiel unter „Lieblinge“.', weg: 'Nicht mehr gemerkt.', merk: 'gemerkten' },
    tabs: { programm: { sicht: programm }, meine: { sicht: angestrichen }, rang: { sicht: rang }, jahr: { sicht: jahr } },
    seiten: { spiel: spielSeite, spieler: spielerSeite, einstellungen: A.einstellungen, woerter: A.woerter },
    // Der Ball liegt außerhalb des Inhalts. So geht die Naht nur einmal an.
    vorher(belag) {
      const f = document.getElementById('foto'); if (f.dataset.jetzt === belag) return;
      f.dataset.jetzt = belag; const n = document.createElement('div'); n.dataset.b = belag; f.append(n);
      setTimeout(() => { while (f.children.length > 1) f.firstChild.remove(); }, 1200);
    },
    rahmen: inhalt => `<header class="kopf">${A.seite ? knopf('zurueck', `${zeichen('zurueck')}Zurück`, { c: 'knopf zurueck' }) : `<p class="marke">Aufschlag<span>${A.kopfZeit()}</span></p>`}${A.seite && A.seite.art === 'einstellungen' ? '' : knopf('einstellungen', `${zeichen('zahnrad')}<span class="wort">Einstellungen</span>`, { c: 'rund', label: 'Einstellungen' })}</header>
      <main data-inhalt class="s-${A.seite ? A.seite.art : A.tab}">${inhalt}</main>
      <nav aria-label="Bereiche">${TABS.map(([id, n, z]) => knopf('tab', `${zeichen(z)}<span>${n}</span>`, { c: `tab${!A.seite && A.tab === id ? ' da' : ''}`, id, hier: !A.seite && A.tab === id })).join('')}</nav>`,
  });
})();
