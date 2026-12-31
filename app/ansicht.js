/* Die Ansichten: ein Tennisbild in Langzeitbelichtung, davor klares Glas und eine riesige Zahl. */
(function () {
  const A = window.App, K = window.Kern, D = window.Daten, { esc, zeichen, knopf } = A;
  const BELAG = { hart: 'Hartplatz', sand: 'Sand', rasen: 'Rasen', nacht: 'Hartplatz' };
  const empf = A.empf;
  const ZE = { ja: 'haken', vielleicht: 'fernseher', nein: 'fernseher' };
  const sender = m => knopf('spiel', `${zeichen('fernseher')}${A.sender(m)}${zeichen('weiter')}`, { c: 'sender', id: m.id, kk: 'tv' });


  const flagge = p => p.offen ? '<i class="flagge offen" aria-hidden="true">?</i>' : A.flagge(p.land);
  const gross1 = s => s.replace(/^./, c => c.toUpperCase());

  // Wer gegen wen: zwei Seiten mit Flagge, wie auf der Anzeigetafel.
  function paar(m, kurz) {
    const now = A.now(), p = K.paarung(A.z, m, now, A.spiele), sg = K.zu(A.z, m, now) ? -1 : K.sieger(m);
    const seite = i => `<span class="seite${sg === i ? ' sieg' : ''}">${flagge(p[i])}<b>${esc(K.knapp(p[i]))}</b><span class="${kurz ? 'nur-ton' : 'land'}">${esc(p[i].land)}</span></span>`;
    return `${seite(K.folge(A.z, p)[0])}<span class="gegen">gegen</span>${seite(K.folge(A.z, p)[1])}`;
  }
  // Spielstand: eine Zeile je Seite, eine Spalte je Satz.
  function tafel(m) {
    const now = A.now(), zu = K.zu(A.z, m, now), p = K.paarung(A.z, m, now, A.spiele), s = zu ? [] : K.saetze(m), sg = zu ? -1 : K.sieger(m), l = s[s.length - 1];
    if (!s.length) return '';
    return `<table class="tafel"><caption class="nur-ton">Spielstand nach Sätzen</caption><thead><tr><td></td>${s.map((x, n) => `<th scope="col">${n + 1}<span class="nur-ton">. Satz</span></th>`).join('')}</tr></thead><tbody>${K.folge(A.z, p).map(i => `<tr class="${sg === i ? 'sieg' : ''}"><th scope="row"><span>${flagge(p[i])}<span>${esc(K.knapp(p[i]))}</span></span></th>${s.map(x => `<td class="${K.gewonnen(x[i], x[1 - i]) ? 'gew' : ''}${m.st === 'live' && x === l && !K.gewonnen(...x) && !K.gewonnen(x[1], x[0]) ? ' jetzt' : ''}">${x[i][0]}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  }

  function zeile(m) {
    const now = A.now(), zu = K.zu(A.z, m, now), p = K.paarung(A.z, m, now, A.spiele), s = zu ? [] : K.saetze(m), sg = zu ? -1 : K.sieger(m);
    const wer = i => `<span class="n${sg === i ? ' sieg' : ''}">${flagge(p[i])}<span>${esc(K.knapp(p[i]))}</span><span class="s">${s.map(x => `<i class="${K.gewonnen(x[i], x[1 - i]) ? 'gew' : ''}">${x[i][0]}</i>`).join('')}</span></span>`;
    const links = m.st === 'live' ? '<b class="live">Läuft</b>' : m.st === 'aus' ? `<b>${K.uhr(m.t)}</b><span>vorbei</span>` : m.offen ? '<b>Zeit</b><span>offen</span>' : `<b>${K.uhr(m.t)}</b><span>${K.teile(m.t).h < 6 ? 'nachts' : 'Uhr'}</span>`;
    return `<li>${knopf('spiel', `<span class="zeit">${links}</span><span class="paar">${K.folge(A.z, p).map(wer).join('')}</span>
      <span class="unter">${esc(m.runde)}${m.st === 'vor' ? '' : '. ' + esc(zu ? (m.st === 'live' ? 'Spielstand' : 'Ergebnis') + ' verdeckt.' : m.st === 'live' ? K.standSatz(m, K.folge(A.z, p)[0]) : K.ergebnisSatz(m))}</span>`, { c: 'spiel', id: m.id })}${m.st === 'aus' && !zu ? '' : `<div class="unten">${m.st === 'aus' ? '' : A.kanal(m)}${m.st === 'vor' ? A.glocke(m, 'knopf klein', 'knopf klein an') : zu ? A.zeigen(m, 'knopf klein', 'l') : ''}</div>`}</li>`;
  }
  // Trennzeile, sobald die Nacht beginnt, damit 1:40 Uhr nach 10:30 Uhr nicht falsch wirkt.
  const mitNacht = l => { let war = false; return l.map(m => { const n = !m.offen && K.teile(m.t).h < 6, k = n && !war ? `<li class="tagzeile">In der Nacht zu ${K.wochentag(K.teile(m.t).tag)}</li>` : ''; war = n; return k + zeile(m); }).join(''); };
  const mitTag = l => { let t = ''; return l.map(m => { const x = A.tagZeile(m), k = x === t ? '' : `<li class="tagzeile">${x}</li>`; t = x; return k + zeile(m); }).join(''); };
  const karte = (titel, inhalt, sym, c = '') => `<section class="glas block ${c}"><h2>${sym ? zeichen(sym) : ''}${titel}</h2>${inhalt}</section>`;
  const spielListe = l => {
    const g = []; for (const m of l) { const x = g[g.length - 1]; x && x[0] === m.tu.name ? x[1].push(m) : g.push([m.tu.name, [m]]); }
    return g.map(([n, ms]) => karte(esc(n), `<ul class="spiele">${mitNacht(ms)}</ul>`, 'pokal')).join('');
  };

  const sprechen = () => A.kannSprechen ? knopf('sprich', `${zeichen(A.spricht ? 'stopp' : 'ton')}${A.spricht ? 'Stopp' : 'Vorlesen'}`, { c: 'knopf glas' }) : '';
  const erinnern = (m, voll) => A.erinnern(m, 'knopf haupt', 'knopf glas', voll);
  const mehrZum = m => knopf('spiel', 'Mehr zum Spiel', { c: 'knopf glas', id: m.id, kk: 'mehr' });
  // Drei Zeilen, die mittlere riesig: der Satz mit seiner Zahl.
  const satz = (t, unter) => { const x = A.zerlege(t); return `<h1 class="${x ? 'mit-zahl' : ''}">${x ? `<span class="vor">${esc(x.vor)}</span> <span class="zahl"><b>${x.zahl}</b> <span>${esc(x.nach.replace(/\.$/, ''))}</span></span>` : esc(t)}</h1>${unter ? `<p class="lead">${unter}</p>` : ''}`; };
  const fuss = (label, wert, tasten) => `<div class="fuss">${label ? `<p><span>${label}</span><b>${wert}</b></p>` : ''}<div class="tasten">${tasten}</div></div>`;

  function heute() {
    const a = A.antwort(), m = a.m, now = A.now();
    const zu = m && K.zu(A.z, m, now), rest = K.wichtige(A.z, K.amTag(A.spiele, K.tvTag(now)), now, A.spiele).filter(x => x !== a.kommt), weiter = rest.filter(x => x.st !== 'aus' && !(x === m && x.st === 'live')).slice(0, 6), kommt = weiter.filter(x => x !== m), war = rest.filter(x => x.st === 'aus' && x !== m && !(x.id in A.z.gemerkt));
    const gemerkt = A.spiele.filter(x => x.id in A.z.gemerkt && x !== m && x !== a.kommt && !kommt.includes(x) && (x.st !== 'aus' || now - x.t < 48 * K.STD));
    const offen = m && m.st === 'vor' && !m.offen ? K.inZeit(m.t, now) : '';
    const stand = m && m.st !== 'vor' && !zu, w = m && A.wecker(m);
    const hero = `<div class="lockup">${satz(a.titel, m ? `${stand && a.zeile ? esc(a.zeile) + '. ' : ''}${esc(m.runde)}, ${esc(m.tu.name)}${a.weiter ? `<br>${esc(K.knapp(m.p[a.i]))} ${a.weiter}.` : ''}` : esc(a.zeile))}${a.tage ? `<p class="tage"><b>${a.tage}</b> <span>${a.tage === 1 ? 'Tag' : 'Tage'} bis ${esc(a.s.name)}</span></p>` : ''}</div>`;
    // Bei sehr großer Schrift und solange ein Schritt offen ist, steht der Knopf vor den Sendern, damit er ohne Scrollen zu sehen ist.
    const teile = m ? [m.st !== 'aus' ? sender(m) : '', zu ? fuss(m.st === 'live' ? 'Spielstand' : 'Ergebnis', 'ist verdeckt', A.zeigen(m, 'knopf glas')) : m.st === 'vor' ? fuss(...(w || [offen ? 'Beginn' : '', offen]), erinnern(m)) : ''] : [];
    if (A.z.schrift === 2 || w) teile.reverse();
    const kopfKarte = m ? `<section class="glas haupt-karte">
        ${stand ? `${tafel(m)}${a.satz ? `<p class="stand-satz">${esc(a.satz)}</p>` : ''}${A.wieder(m, 'knopf glas')}` : knopf('spiel', paar(m, true), { c: 'duell', id: m.id, kk: 'duell' })}
        ${teile.join('')}</section>` : '';
    return `<div class="oben">${hero}<div class="neben">${kopfKarte}<div class="tasten reihe">${m ? mehrZum(m) : a.art === 'stoerung' ? knopf('neu', `${zeichen('neu')}Neu laden`, { c: 'knopf haupt' }) : ''}${sprechen()}</div></div></div>
      <div class="rest">
      ${A.umzug('knopf glas')}
      ${a.kommt ? karte('Als Nächstes', `<ul class="spiele">${zeile(a.kommt)}</ul>`, 'uhr') : ''}
      <section class="block frei"><h2>Meine Lieblinge</h2><ul class="lieblinge">${A.z.lieblinge.map(liebling).join('')}</ul>${A.z.lieblinge.length ? '' : `<p>Noch niemand ausgewählt.</p>${knopf('tab', 'Spieler suchen', { c: 'knopf glas', id: 'rang', kk: 'leer' })}`}</section>
      ${kommt.length ? karte(m ? 'Außerdem heute und nachts' : 'Heute und in der Nacht', `<ul class="spiele">${mitNacht(kommt)}</ul>${knopf('tab', 'Alle Spiele', { c: 'knopf glas breit', id: 'spiele', kk: 'alle' })}`, 'uhr') : ''}
      ${gemerkt.length ? karte('Gemerkte Spiele', `<ul class="spiele tagweise">${mitTag(gemerkt)}</ul>`, 'glocke') : ''}
      ${war.length ? `<details class="glas block war"><summary>Schon gespielt, ${war.slice(-5).length} ${war.length === 1 ? 'Spiel' : 'Spiele'}</summary><ul class="spiele">${war.slice(-5).map(zeile).join('')}</ul></details>` : ''}
      ${m ? '' : `<section class="block frei"><h2>Die nächsten Turniere</h2><ul class="baender">${K.naechsteTurniere(K.teile(now).tag).slice(0, 3).map(turnier).join('')}</ul>${knopf('tab', 'Alle Turniere', { c: 'knopf glas breit', id: 'jahr', kk: 'alle' })}</section>`}
      ${A.frage('knopf glas')}
      <div class="tasten reihe">${A.lexikon('knopf glas')}${knopf('einstellungen', `${zeichen('zahnrad')}Schrift und Einstellungen`, { c: 'knopf glas', kk: 'unten' })}</div><p class="stand">${esc(A.standText())}${knopf('neu', 'Neu laden', { c: 'text' })}</p></div>`;
  }
  function liebling(l) {
    const p = A.platz(l[0]);
    return `<li>${knopf('spieler', `${p ? A.flagge(p.land) : zeichen('herz')}<span class="wer"><b>${esc(l[1])}</b><span>${esc(A.was(l[0]))}</span></span>${p ? `<span class="rang"><span>Weltrang</span> <b>${p.platz}</b></span>` : ''}`, { c: 'glas liebling', id: l[0], n: l[1], tour: l[2] })}</li>`;
  }

  function spiele() {
    const now = A.now(), h = K.tvTag(now), tag = K.plusTage(h, A.tag), l = K.amTag(A.spiele, tag), w = K.wichtige(A.z, l, now, A.spiele), sicht = A.alle ? l : w.length ? w : l.slice(0, 8), mehr = l.length - sicht.length, vor = sicht.filter(m => m.st !== 'aus'), war = A.tag === 0 && vor.length ? sicht.filter(m => m.st === 'aus') : [];
    return `<h1>Spiele</h1><div class="tage-wahl" role="group" aria-label="Tag">${[-1, 0, 1, 2, 3].map(n => { const t = K.plusTage(h, n); return knopf('tag', `<b>${+t.slice(8)}</b><span>${n === 0 ? 'Heute' : K.datum(t, { weekday: 'short' }).replace('.', '')}<i class="nur-ton">, ${K.langDatum(t)}</i></span>`, { c: 'glas kachel', id: n, an: A.tag === n }); }).join('')}</div>
      ${l.length ? `<p class="lead">${A.alle ? `Alle ${l.length} Spiele.` : mehr ? 'Lieblinge, Deutsche und die großen Namen.' : `${l.length === 1 ? 'Ein Spiel' : `${l.length} Spiele`}, dazu die Nacht bis 6 Uhr.`}</p>${spielListe(war.length ? vor : sicht)}${war.length ? `<details class="glas block war"><summary>Schon gespielt, ${war.length} ${war.length === 1 ? 'Spiel' : 'Spiele'}</summary><ul class="spiele">${war.map(zeile).join('')}</ul></details>` : ''}${mehr || A.alle ? knopf('alle', A.alle ? 'Nur die wichtigen zeigen' : `Alle ${l.length} Spiele zeigen`, { c: 'knopf glas' }) : ''}`
        : `<div class="nichts"><p class="lead">${esc(A.leerTag(tag, A.tag, tvJahr))}</p>${knopf('tab', 'Zu den Turnieren', { c: 'knopf glas', id: 'jahr', kk: 'x' })}</div>`}
      <p class="stand">${esc(A.standText())}${knopf('neu', 'Neu laden', { c: 'text' })}</p>`;
  }

  function rang() {
    const r = A.rangZeilen();
    return `<h1>Rangliste</h1><div class="wahl" role="group" aria-label="Tour">${[['atp', 'Herren'], ['wta', 'Damen']].map(([k, n]) => knopf('tour', n, { c: 'teil', id: k, an: A.tour === k })).join('')}</div>
      <div class="filter"><label class="suche">${zeichen('lupe')}<span class="nur-ton">Name suchen</span><input id="suche" data-k="suche" type="search" placeholder="Name suchen" value="${esc(A.suche)}" autocomplete="off" autocorrect="off" enterkeyhint="search"></label>${knopf('deutsche', 'Nur Deutsche', { c: 'knopf glas schalt', an: A.nurDe })}</div>
      ${r.aehnlich ? `<p class="lead">„${esc(A.suche)}“ steht nicht in der Liste. Ähnlich klingt:</p>` : ''}${r.sicht.length ? `<ol class="glas rangliste">${r.sicht.map(x => { const f = K.istLiebling(A.z, x[3]); return `<li>${knopf('spieler', `<b class="nr">${x[0]}</b>${A.flagge(x[5])}<span class="wer"><b>${esc(x[4])}</b><span>${A.suche.trim() ? A.TOUR[x[7]] + ', ' : ''}${esc(x[5])}${A.punkte(x[2])}</span></span><span class="bew">${A.bewegung(x[0], x[1])}</span>`, { c: 'rz', id: x[3], n: x[4], tour: x[7] })}${knopf('liebling', `${zeichen('herz')}<span>Liebling</span>`, { c: 'merk', id: x[3], n: x[4], tour: x[7], an: f, label: `Liebling: ${x[4]}` })}</li>`; }).join('')}</ol>` : `${A.niemand()}${knopf('leeren', 'Suche leeren', { c: 'knopf glas' })}`}
      ${r.mehr ? knopf('mehr', 'Alle 150 zeigen', { c: 'knopf glas' }) : ''}
      <p class="stand">${A.rangStand()} ${knopf('woerter', 'Wie die Rangliste funktioniert', { c: 'text', id: 'Weltrangliste' })}</p>`;
  }

  const spanne = s => { const [a, b] = [s.von, s.bis]; return a.slice(5, 7) === b.slice(5, 7) ? `${+a.slice(8)}. bis ${K.langDatum(b)}` : `${K.langDatum(a)} bis ${K.langDatum(b)}`; };
  const tvJahr = A.tvJahr;
  const MON = t => K.datum(t, { month: 'short' }).replace('.', '');
  function turnier(s) {
    const h = K.teile(A.now()).tag, da = s.von <= h && s.bis >= h, x = K.tageZwischen(h, s.von), si = D.SIEGER_2026[s.id], z = s.von.slice(5, 7) !== s.bis.slice(5, 7);
    if (!s.slam) return `<li class="glas termin"><p class="wann2"><span class="nur-ton">${spanne(s)}</span><span aria-hidden="true"><b>${+s.von.slice(8)}.–${+s.bis.slice(8)}.</b><span>${z ? `${MON(s.von)}/${MON(s.bis)}` : MON(s.von)}</span></span></p><div><h3>${esc(s.name)}</h3><p>${s.ort === s.name ? '' : `${esc(s.ort)}, `}${s.art || BELAG[s.belag]}${da ? '. <b class="live">Läuft</b>' : x > 0 && x <= 60 ? `. <b>In ${x} ${x === 1 ? 'Tag' : 'Tagen'}</b>` : ''}</p><p class="tv">${zeichen('fernseher')}<span>${tvJahr(s)}</span></p>${D.TV[s.tv].offen ? `<p class="klein">${D.TV[s.tv].offen}</p>` : ''}</div></li>`;
    return `<li class="band" data-belag="${s.belag}"><div class="bild"></div><div class="wannwo"><p class="datum"><span class="nur-ton">${spanne(s)}</span><span aria-hidden="true">${z ? `<b>${+s.von.slice(8)}.</b> ${MON(s.von)} <b>– ${+s.bis.slice(8)}.</b> ${MON(s.bis)}` : `<b>${+s.von.slice(8)}.–${+s.bis.slice(8)}.</b> ${MON(s.von)}`}</span></p>${da ? '<b class="live">Läuft</b>' : x > 0 && x <= 60 ? `<b class="marke2">in ${x} ${x === 1 ? 'Tag' : 'Tagen'}</b>` : ''}</div>
      <h3>${esc(s.name)}</h3><p>${s.ort === s.name ? '' : `${esc(s.ort)}, `}${s.art || BELAG[s.belag]}</p><p class="tv">${zeichen('fernseher')}<span>${tvJahr(s)}</span></p>
      ${s.slam ? `<details data-k="d${s.id}"><summary>Zeiten und Titelverteidiger</summary><p>${s.zeiten}</p><p>${s.finale}</p><p>2026 gewannen ${si[1]} und ${si[0]}.</p>${D.TV[s.tv].offen ? `<p>${D.TV[s.tv].offen}</p>` : ''}</details>` : D.TV[s.tv].offen ? `<p class="klein">${D.TV[s.tv].offen}</p>` : ''}</li>`;
  }
  function jahr() {
    const alle = K.naechsteTurniere(K.teile(A.now()).tag), f = A.alle ? alle : alle.filter(s => s.slam || s.de);
    let mon = '';
    return `<h1>Tennisjahr 2027</h1><div class="wahl" role="group" aria-label="Auswahl">${knopf('alle', 'Die großen vier und Deutschland', { c: 'teil', an: !A.alle, kk: 1 })}${knopf('alle', 'Alle Turniere', { c: 'teil', an: A.alle, kk: 2 })}</div>
      <ul class="baender">${f.map(s => { const m = K.datum(s.von, { month: 'long' }); const k = m !== mon ? `<li class="monat"><h2>${m}</h2></li>` : ''; mon = m; return k + turnier(s); }).join('')}</ul><p class="stand">Termine Stand Dezember 2026, Sender Stand ${D.STAND_TV}.</p>`;
  }

  function spielSeite(s) {
    const m = A.spiel(s.id), now = A.now();
    if (!m) return `<h1>Nicht mehr im Programm</h1><p class="lead">Dieses Spiel liegt zu weit zurück.</p>`;
    const zu = K.zu(A.z, m, now), p = K.paarung(A.z, m, now, A.spiele), e = empf(m), bald = K.inZeit(m.t, now);
    const f = K.folge(A.z, p), beginn = m.st === 'live' ? `Läuft gerade, ${A.kopfStand()}` : gross1(esc(K.wann(m.t, now, m.offen))) + (m.offen ? ', Uhrzeit noch offen' : '');
    return `<div class="lockup"><h1 class="duo"><span>${flagge(p[f[0]])}${esc(K.knapp(p[f[0]]))}</span> <small>gegen</small> <span>${flagge(p[f[1]])}${esc(K.knapp(p[f[1]]))}</span></h1>${m.st === 'vor' ? `<p class="wann">${beginn}</p>` : ''}<p class="lead">${esc(m.runde)}, ${esc(m.tu.name)}</p></div>
      ${tafel(m) || zu || m.st === 'live' ? `<section class="glas haupt-karte">${tafel(m)}${!zu && m.st === 'live' ? `<p class="stand-satz">${esc(K.standSatz(m, f[0]))}</p>` : !zu && m.st === 'aus' ? `<p class="stand-satz">${esc(K.ergebnisSatz(m))}</p>` : ''}${A.wieder(m, 'knopf glas')}${zu ? `<p class="stand-satz">${m.st === 'live' ? 'Der Spielstand' : 'Das Ergebnis'} ist verdeckt.</p>${fuss('', '', A.zeigen(m, 'knopf glas'))}` : ''}</section>` : ''}
      <div class="glas block">${m.st === 'vor' ? fuss(...(A.wecker(m) || [bald && !m.offen ? 'Beginn' : '', bald]), erinnern(m, true)) : ''}<dl class="angaben">${m.st === 'vor' ? '' : `<div>${zeichen('uhr')}<dt>Wann</dt><dd>${beginn}</dd></div>`}
        ${m.st === 'aus' ? '' : `<div>${zeichen('fernseher')}<dt>Wo</dt><dd>${A.sender(m)}${e.offen ? ` <span class="klein">${e.offen}</span>` : ''}${knopf('einstellungen', 'Ändern, was du empfangen kannst', { c: 'text', kk: 'tv' })}</dd></div>`}
        <div>${zeichen('ort')}<dt>Platz</dt><dd>${m.platz ? `${esc(m.platz)}, ` : ''}${BELAG[m.tu.belag]}</dd></div></dl></div>
      <section class="block frei"><h2>Wer spielt</h2><ul class="lieblinge">${f.map(i => p[i]).filter(x => !x.offen).map(x => { const r = A.platz(x.id); return `<li>${knopf('spieler', `${flagge(x)}<span class="wer"><b>${esc(x.n)}</b><span>${esc(x.land)}</span></span>${r ? `<span class="rang"><span>Weltrang</span> <b>${r.platz}</b></span>` : ''}`, { c: 'glas liebling', id: x.id, n: x.n, tour: m.tour })}</li>`; }).join('')}</ul></section>
      <section class="glas block"><h2>Kurz erklärt</h2><div class="woerter">${A.hilfen(m).map(([w, t]) => `<details><summary>${w}</summary><p>${t}</p></details>`).join('')}</div></section>`;
  }
  function spielerSeite(s) {
    const p = A.platz(s.id), f = K.istLiebling(A.z, s.id), l = A.spiele.filter(m => m.p.some(x => x.id === s.id)), now = A.now(), geheim = K.nochVerdeckt(A.z, now, A.spiele, s.id), vor = geheim ? [] : l.filter(m => m.st !== 'aus'), aus = l.filter(m => m.st === 'aus').reverse();
    const land = p ? p.land : (l[0] ? l[0].p.find(x => x.id === s.id).land : ''), nr = p ? `${p.punkte ? `${p.punkte.toLocaleString('de-DE')} Punkte${p.vor && p.vor !== p.platz ? `, vorher Platz ${p.vor}` : ''}` : `Stand ${K.langDatum(D.RANG_ZUSATZ.stand)}`}` : '';
    return `<div class="lockup"><h1><span>${esc(s.n)}</span></h1><p class="lead mit-flagge">${land ? A.flagge(land) : ''}${esc(land)}</p>
      ${p ? `<p class="platz-zahl"><b>${p.platz}</b><span>Platz der Weltrangliste<br>${nr}</span></p>` : '<p class="lead">Zurzeit nicht unter den ersten 150 der Weltrangliste.</p>'}</div>
      <div class="tasten reihe">${knopf('liebling', `${zeichen('herz')}${f ? 'Ist ein Liebling' : 'Zu den Lieblingen'}`, { c: f ? 'knopf glas an' : 'knopf haupt', id: s.id, n: s.n, tour: s.tour, an: f })}</div>
      ${karte('Nächstes Spiel', vor.length ? `<ul class="spiele">${mitTag(vor.slice(0, 2))}</ul>` : geheim ? '<p>Das letzte Ergebnis ist noch verdeckt. Deck es unten auf, dann steht hier, wie es weitergeht.</p>' : `<p>${esc(s.n)}: ${esc(A.was(s.id))}.</p>`, 'uhr')}
      ${aus.length ? karte('Zuletzt', `<ul class="spiele">${mitTag(aus.slice(0, 5))}</ul>`, 'haken') : ''}`;
  }

  const TABS = [['heute', 'Heute', 'haus'], ['spiele', 'Spiele', 'liste'], ['rang', 'Rangliste', 'pokal'], ['jahr', 'Turniere', 'kalender']];
  A.start({
    worte: { da: 'Gemerkt. Das Spiel steht unter „Heute“.', weg: 'Nicht mehr gemerkt. Einen Kalendereintrag löschst du im Kalender.', merk: 'gemerkten' },
    tabs: { heute: { sicht: heute }, spiele: { sicht: spiele }, rang: { sicht: rang }, jahr: { sicht: jahr } },
    seiten: { spiel: spielSeite, spieler: spielerSeite, einstellungen: A.einstellungen, woerter: A.woerter },
    // Das Foto liegt außerhalb des Inhalts. So bleibt es stehen, wenn sich nur Zahlen ändern.
    vorher(belag, tour) {
      if (tour === 'wta' && belag !== 'nacht') belag += '-damen';
      const f = document.getElementById('foto'); if (f.dataset.jetzt === belag) return;
      f.dataset.jetzt = belag; const n = document.createElement('div'); n.dataset.b = belag; f.append(n);
      setTimeout(() => { while (f.children.length > 1) f.firstChild.remove(); }, 1200);
    },
    rahmen: inhalt => `<header class="kopf">${A.seite ? knopf('zurueck', `${zeichen('zurueck')}Zurück`, { c: 'knopf glas zurueck' }) : `<p class="marke">Aufschlag<span>${A.kopfZeit()}</span></p>`}${A.seite && A.seite.art === 'einstellungen' ? '' : knopf('einstellungen', `${zeichen('zahnrad')}<span class="wort">Einstellungen</span>`, { c: 'glas rund', label: 'Einstellungen' })}</header>
      <main data-inhalt class="s-${A.seite ? A.seite.art : A.tab}">${inhalt}</main>
      <nav class="glas" aria-label="Bereiche">${TABS.map(([id, n, z]) => knopf('tab', `${zeichen(z)}<span>${n}</span>`, { c: `tab${!A.seite && A.tab === id ? ' da' : ''}`, id, hier: !A.seite && A.tab === id })).join('')}</nav>`,
  });
})();
