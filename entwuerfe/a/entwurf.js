/* Entwurf A „Der Platz“: Die App hat den Belag des laufenden Turniers, jedes Spiel ist ein Platz. */
(function () {
  const A = window.App, K = window.Kern, D = window.Daten, { esc, zeichen, knopf } = A;
  const BELAG = { hart: 'Hartplatz', sand: 'Sand', rasen: 'Rasen', nacht: 'Hartplatz' };
  const empf = A.empf;
  const ZE = { ja: 'haken', vielleicht: 'fernseher', nein: 'fernseher' };
  const sender = m => { const e = empf(m); return knopf('spiel', `${zeichen(ZE[e.kann])}<span>${esc(e.text)}</span>${zeichen('weiter')}`, { c: `sender ${e.kann}`, id: m.id, kk: 'tv' }); };
  const grossAnfang = s => s.replace(/^./, c => c.toUpperCase());
  const senderKurz = m => { const e = empf(m); return e.kann === 'ja' ? e.sender : e.kann === 'vielleicht' ? `vielleicht ${e.sender}` : `nur ${e.sender}`; };

  // Signatur: das Spiel als Platz von oben, zwei Hälften, Netz dazwischen.
  function platzBild(m) {
    const now = A.now(), zu = K.zu(A.z, m, now), p = K.paarung(A.z, m, now, A.spiele), s = zu ? [] : K.saetze(m), sg = zu ? -1 : K.sieger(m);
    const oben = K.folge(A.z, p)[0]; // Liebling spielt oben
    const haelfte = i => `<div class="haelfte${sg === i ? ' sieg' : ''}">
        <p class="wer">${K.istLiebling(A.z, p[i].id) ? zeichen('herz') : ''}<b>${esc(K.knapp(p[i]))}</b>${sg === i ? '<span class="gewonnen">Sieg</span>' : ''}</p>
        <p class="land">${esc(p[i].land)}${p[i].setz ? `, gesetzt an ${p[i].setz}` : ''}</p>
        ${s.length ? `${i === oben ? `<p class="satznr">${s.map((x, n) => `<span>${n + 1}.${s.length < 4 ? ' Satz' : ''}</span>`).join('')}</p>` : ''}<p class="saetze">${s.map(x => { const [a, b] = i ? [x[1], x[0]] : x; return `<span class="${K.gewonnen(a, b) ? 'gew' : ''}${m.st === 'live' && x === s[s.length - 1] && !K.gewonnen(a, b) && !K.gewonnen(b, a) ? ' jetzt' : ''}">${a[0]}</span>`; }).join('')}</p>` : ''}
      </div>`;
    return `<div class="platz${s.length ? '' : ' leer'}"><svg class="linien" viewBox="0 0 300 400" preserveAspectRatio="none" aria-hidden="true"><path d="M34 0v400M266 0v400M150 168v64"/></svg>
      ${haelfte(oben)}<div class="netz" aria-hidden="true"></div>${haelfte(1 - oben)}</div>`;
  }

  // Eine Zeile ist ein flacher Platz: zwei Namen, dazwischen das Netz.
  function zeile(m) {
    const now = A.now(), zu = K.zu(A.z, m, now), p = K.paarung(A.z, m, now, A.spiele), s = zu ? [] : K.saetze(m), sg = zu ? -1 : K.sieger(m);
    const wer = i => `<span class="n${sg === i ? ' sieg' : ''}">${K.istLiebling(A.z, p[i].id) ? zeichen('herz') : ''}<span>${esc(K.knapp(p[i]))}</span><span class="s">${s.map(x => `<i class="${K.gewonnen(x[i], x[1 - i]) ? 'gew' : ''}">${x[i][0]}</i>`).join('')}</span></span>`;
    const links = m.st === 'live' ? '<b class="live">Läuft</b>' : m.st === 'aus' ? `<b>${K.uhr(m.t)}</b><span>beendet</span>` : m.offen ? '<b>Zeit</b><span>offen</span>' : `<b>${K.uhr(m.t)}</b><span>${K.teile(m.t).h < 6 ? 'nachts' : 'Uhr'}</span>`;
    return `<li>${knopf('spiel', `<span class="zeit">${links}</span><span class="paar">${K.folge(A.z, p).map(wer).join('')}</span>
      <span class="unter"><span>${esc(m.runde)}. ${esc(m.st === 'vor' ? grossAnfang(senderKurz(m)) + '.' : zu ? (m.st === 'live' ? 'Spielstand' : 'Ergebnis') + ' verdeckt.' : m.st === 'live' ? K.standSatz(m, K.folge(A.z, p)[0]) : K.ergebnisSatz(m))}</span>${zeichen('weiter')}</span>`, { c: 'spiel', id: m.id })}</li>`;
  }
  // Trennzeile, sobald die Nacht beginnt, damit 1:40 Uhr nach 10:30 Uhr nicht falsch wirkt.
  const mitNacht = l => { let war = false; return l.map(m => { const n = !m.offen && K.teile(m.t).h < 6, k = n && !war ? `<li class="tagzeile">In der Nacht zu ${K.wochentag(K.teile(m.t).tag)}</li>` : ''; war = n; return k + zeile(m); }).join(''); };
  const mitTag = l => { let t = ''; return l.map(m => { const x = A.tagZeile(m), k = x === t ? '' : `<li class="tagzeile">${x}</li>`; t = x; return k + zeile(m); }).join(''); };
  const spielListe = l => {
    const g = []; for (const m of l) { const x = g[g.length - 1]; x && x[0] === m.tu.name ? x[1].push(m) : g.push([m.tu.name, [m]]); }
    return g.map(([n, ms]) => `<h2 class="turniername">${esc(n)}</h2><ul class="spiele">${mitNacht(ms)}</ul>`).join('');
  };

  const sprechen = () => A.kannSprechen ? knopf('sprich', `${zeichen(A.spricht ? 'stopp' : 'ton')}${A.spricht ? 'Stopp' : 'Vorlesen'}`, { c: 'knopf linie' }) : '';
  const erinnern = m => A.erinnern(m, ['plus', 'Merken', 'Gemerkt'], 'knopf ballgelb', 'knopf linie', 'knopf linie an');
  const mehrZum = m => knopf('spiel', 'Mehr zum Spiel', { c: 'knopf linie', id: m.id, kk: 'mehr' });

  function heute() {
    const a = A.antwort(), m = a.m, now = A.now(), mitPlatz = m && ['live', 'top-live', 'ergebnis'].includes(a.art);
    const zu = m && K.zu(A.z, m, now), rest = K.wichtige(A.z, K.amTag(A.spiele, K.tvTag(now)), now, A.spiele).filter(x => x !== a.kommt), weiter = rest.filter(x => x.st !== 'aus' && !(x === m && x.st === 'live')).slice(0, 6), kommt = weiter.some(x => x !== m) ? weiter : [], war = rest.filter(x => x.st === 'aus' && x !== m && !(x.id in A.z.gemerkt));
    const gemerkt = A.spiele.filter(x => x.id in A.z.gemerkt && x !== m && x !== a.kommt && !kommt.includes(x) && (x.st !== 'aus' || now - x.t < 48 * K.STD));
    const unter = m ? `${a.zeile ? a.zeile + ', ' : ''}${m.runde}, ${m.tu.name}` : a.zeile;
    const kopf = `<div class="antwort"><h1>${esc(a.titel)}</h1><p class="lead">${esc(unter)}</p>
      ${a.tage ? `<p class="tage"><b>${a.tage}</b><span>${a.tage === 1 ? 'Tag' : 'Tage'}<br>bis ${esc(a.s.name)}</span></p>` : ''}${m && m.st !== 'aus' ? sender(m) : ''}</div>`;
    const tasten = `<div class="tasten">${zu ? A.zeigen(m, 'knopf ballgelb') + mehrZum(m) : m && m.st === 'vor' ? erinnern(m) + mehrZum(m) : m ? mehrZum(m) : a.art === 'stoerung' ? knopf('neu', `${zeichen('neu')}Neu laden`, { c: 'knopf ballgelb' }) : ''}${sprechen()}</div>`;
    return `<section class="hero${mitPlatz ? ' mit-platz' : ''}">${A.hinweisMoment()}${kopf}${m && m.st === 'live' && !zu ? `<p class="lead stark">${esc(K.standSatz(m, a.i))}</p>` : ''}${mitPlatz ? platzBild(m) : ''}${tasten}</section>
      <div class="rest">
      ${a.kommt ? `<section><h2>Als Nächstes</h2><ul class="spiele">${zeile(a.kommt)}</ul></section>` : ''}
      ${kommt.length ? `<section><h2>Heute und in der Nacht</h2><ul class="spiele">${mitNacht(kommt)}</ul>${knopf('tab', 'Alle Spiele', { c: 'knopf linie', id: 'spiele', kk: 'alle' })}</section>` : ''}
      ${gemerkt.length ? `<section><h2>Gemerkte Spiele</h2><ul class="spiele tagweise">${mitTag(gemerkt)}</ul></section>` : ''}
      ${war.length ? `<section><h2>Heute schon gespielt</h2><ul class="spiele">${war.slice(-5).map(zeile).join('')}</ul></section>` : ''}
      <section><h2>Meine Lieblinge</h2><ul class="lieblinge">${A.z.lieblinge.map(liebling).join('')}</ul>${A.z.lieblinge.length ? '' : `<p>Noch niemand ausgewählt.</p>${knopf('tab', 'Aus der Rangliste wählen', { c: 'knopf linie', id: 'rang', kk: 'leer' })}`}</section>
      ${m ? '' : `<section><h2>Die nächsten Turniere</h2><ul class="baender">${K.naechsteTurniere(K.teile(now).tag).slice(0, 3).map(turnier).join('')}</ul>${knopf('tab', 'Alle Turniere', { c: 'knopf linie', id: 'jahr', kk: 'alle' })}</section>`}
      ${A.frage('knopf linie')}
      <div>${A.lexikon('knopf linie')}</div><p class="stand">${esc(A.standText())}${knopf('neu', 'Neu laden', { c: 'text' })}</p></div>`;
  }
  function liebling(l) {
    const p = A.platz(l[0]);
    return `<li>${knopf('spieler', `${zeichen('herz')}<span class="wer"><b>${esc(l[1])}</b><span>${esc(A.was(l[0]))}</span></span>${p ? `<span class="rang"><span>Weltrang</span><b>${p.platz}</b></span>` : ''}`, { c: 'liebling', id: l[0], n: l[1], tour: l[2] })}</li>`;
  }

  function spiele() {
    const now = A.now(), h = K.tvTag(now), tag = K.plusTage(h, A.tag), l = K.amTag(A.spiele, tag), w = K.wichtige(A.z, l, now, A.spiele), sicht = A.alle ? l : w.length ? w : l.slice(0, 8), mehr = l.length - sicht.length;
    return `<h1>Spiele</h1><div class="wahl tage-wahl" role="group" aria-label="Tag">${[-1, 0, 1, 2].map(n => { const t = K.plusTage(h, n); return knopf('tag', `<b>${n < 2 ? K.tagName(t, now) : K.datum(t, { weekday: 'short' }).replace('.', '')}</b><span>${K.datum(t, { day: 'numeric', month: 'numeric' })}</span>`, { c: 'teil', id: n, an: A.tag === n }); }).join('')}</div>
      ${l.length ? `<p class="lead">${A.alle ? `Alle ${l.length} Spiele.` : mehr ? 'Lieblinge, Deutsche und die großen Namen.' : `${l.length === 1 ? 'Ein Spiel' : `${l.length} Spiele`}, dazu die Nacht bis 6 Uhr.`}</p>${spielListe(sicht)}${mehr || A.alle ? knopf('alle', A.alle ? 'Nur die wichtigen zeigen' : `Alle ${l.length} Spiele zeigen`, { c: 'knopf linie' }) : ''}`
        : `<div class="nichts"><p class="lead">${esc(A.leerTag(tag, A.tag, tvJahr))}</p>${knopf('tab', 'Zu den Turnieren', { c: 'knopf linie', id: 'jahr', kk: 'x' })}</div>`}
      <p class="stand">${esc(A.standText())}${knopf('neu', 'Neu laden', { c: 'text' })}</p>`;
  }

  function rang() {
    const r = A.rangZeilen();
    return `<h1>Rangliste</h1><div class="wahl" role="group" aria-label="Tour">${[['atp', 'Herren'], ['wta', 'Damen']].map(([k, n]) => knopf('tour', n, { c: 'teil', id: k, an: A.tour === k })).join('')}</div>
      <div class="filter"><label class="suche">${zeichen('lupe')}<span class="nur-ton">Name suchen</span><input id="suche" data-k="suche" type="search" placeholder="Name suchen" value="${esc(A.suche)}" autocomplete="off" autocorrect="off" enterkeyhint="search"></label>${knopf('deutsche', 'Nur Deutsche', { c: 'knopf linie schalt', an: A.nurDe })}</div>
      ${r.aehnlich ? `<p class="lead">„${esc(A.suche)}“ steht nicht in der Liste. Ähnlich klingt:</p>` : ''}${r.sicht.length ? `<ol class="rangliste">${r.sicht.map(x => { const f = K.istLiebling(A.z, x[3]); return `<li>${knopf('spieler', `<b class="nr">${x[0]}</b><span class="wer"><b>${esc(x[4])}</b><span>${A.suche.trim() ? A.TOUR[x[7]] + ', ' : ''}${esc(x[5])}${x[2] ? `, ${x[2].toLocaleString('de-DE')} Punkte` : ''}</span></span><span class="bew">${A.bewegung(x[0], x[1])}</span>`, { c: 'rz', id: x[3], n: x[4], tour: x[7] })}${knopf('liebling', `${zeichen('herz')}<span>Liebling</span>`, { c: 'merk', id: x[3], n: x[4], tour: x[7], an: f, label: `Liebling: ${x[4]}` })}</li>`; }).join('')}</ol>` : `<p class="lead">Niemand mit „${esc(A.suche)}“ unter den ersten 150.</p>${knopf('leeren', 'Suche leeren', { c: 'knopf linie' })}`}
      ${r.mehr ? knopf('mehr', 'Alle 150 zeigen', { c: 'knopf linie' }) : ''}
      <p class="stand">${A.rangStand()} ${knopf('woerter', 'Wie die Rangliste funktioniert', { c: 'text', id: 'Weltrangliste' })}</p>`;
  }

  const spanne = s => { const [a, b] = [s.von, s.bis]; return a.slice(5, 7) === b.slice(5, 7) ? `${+a.slice(8)}. bis ${K.langDatum(b)}` : `${K.langDatum(a)} bis ${K.langDatum(b)}`; };
  const tvJahr = A.tvJahr;
  function turnier(s) {
    const h = K.teile(A.now()).tag, da = s.von <= h && s.bis >= h, x = K.tageZwischen(h, s.von), si = D.SIEGER_2026[s.id];
    return `<li class="band" data-belag="${s.belag}"><div class="wannwo"><p class="datum">${spanne(s)}</p>${da ? '<b class="live">Läuft</b>' : x > 0 && x <= 60 ? `<b>in ${x} ${x === 1 ? 'Tag' : 'Tagen'}</b>` : ''}</div>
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
    return `<h1>${K.folge(A.z, p).map(i => esc(K.knapp(p[i]))).join(' gegen ')}</h1><p class="lead">${esc(m.runde)}, ${esc(m.tu.name)}${m.st === 'live' && !zu ? `. ${esc(K.standSatz(m, K.folge(A.z, p)[0]))}` : ''}</p>
      ${platzBild(m)}
      <div class="tasten">${zu ? A.zeigen(m, 'knopf ballgelb') : m.st === 'vor' ? erinnern(m) : ''}</div>
      <dl class="angaben"><div><dt>Wann</dt><dd>${m.st === 'live' ? 'Läuft gerade' : esc(K.wann(m.t, now, m.offen)).replace(/^./, c => c.toUpperCase()) + (m.offen ? ', Uhrzeit noch offen' : '')}${m.st === 'vor' && !m.offen && bald ? `, also ${bald}` : ''}</dd></div>
        ${m.st === 'aus' ? '' : `<div><dt>Wo</dt><dd>${esc(e.text)}${e.offen ? ` <span class="klein">${e.offen}</span>` : ''}</dd></div>`}
        ${m.platz ? `<div><dt>Spielort</dt><dd>${esc(m.platz)}</dd></div>` : ''}<div><dt>Belag</dt><dd>${BELAG[m.tu.belag]}</dd></div>
        ${!zu && m.st === 'aus' ? `<div><dt>Ergebnis</dt><dd>${esc(K.ergebnisSatz(m))}</dd></div>` : ''}</dl>
      ${m.st === 'aus' ? '' : knopf('einstellungen', 'Ändern, was du empfangen kannst', { c: 'text', kk: 'tv' })}
      <section><h2>Wer spielt</h2><ul class="lieblinge">${K.folge(A.z, p).map(i => p[i]).filter(x => !x.offen).map(x => { const r = A.platz(x.id); return `<li>${knopf('spieler', `<span class="wer"><b>${esc(x.n)}</b><span>${esc(x.land)}</span></span>${r ? `<span class="rang"><span>Weltrang</span><b>${r.platz}</b></span>` : ''}`, { c: 'liebling', id: x.id, n: x.n, tour: m.tour })}</li>`; }).join('')}</ul></section>
      <section><h2>Kurz erklärt</h2><div class="woerter">${A.hilfen(m).map(([w, t]) => `<details><summary>${w}</summary><p>${t}</p></details>`).join('')}</div></section>`;
  }
  function spielerSeite(s) {
    const p = A.platz(s.id), f = K.istLiebling(A.z, s.id), l = A.spiele.filter(m => m.p.some(x => x.id === s.id)), now = A.now(), geheim = K.nochVerdeckt(A.z, now, A.spiele, s.id), vor = geheim ? [] : l.filter(m => m.st !== 'aus'), aus = l.filter(m => m.st === 'aus').reverse();
    return `<h1>${esc(s.n)}</h1><p class="lead">${esc(p ? p.land : (l[0] ? l[0].p.find(x => x.id === s.id).land : ''))}</p>
      ${p ? `<p class="tage"><b>${p.platz}</b><span>Platz der<br>Weltrangliste</span></p>${p.punkte ? `<p>${p.punkte.toLocaleString('de-DE')} Punkte${p.vor && p.vor !== p.platz ? `, vorher Platz ${p.vor}` : ''}</p>` : `<p>Stand ${K.langDatum(D.RANG_ZUSATZ.stand)}</p>`}` : '<p>Zurzeit nicht unter den ersten 150 der Weltrangliste.</p>'}
      <div class="tasten">${knopf('liebling', `${zeichen('herz')}${f ? 'Ist ein Liebling' : 'Zu den Lieblingen'}`, { c: f ? 'knopf ballgelb' : 'knopf linie', id: s.id, n: s.n, tour: s.tour, an: f })}</div>
      <section><h2>Nächstes Spiel</h2>${vor.length ? `<ul class="spiele">${mitTag(vor.slice(0, 2))}</ul>` : geheim ? '<p>Das letzte Ergebnis ist noch verdeckt. Deck es unten auf, dann steht hier, wie es weitergeht.</p>' : '<p>Zurzeit ist kein Spiel angesetzt.</p>'}</section>
      ${aus.length ? `<section><h2>Zuletzt</h2><ul class="spiele">${mitTag(aus.slice(0, 5))}</ul></section>` : ''}`;
  }

  const TABS = [['heute', 'Heute', 'haus'], ['spiele', 'Spiele', 'liste'], ['rang', 'Rangliste', 'pokal'], ['jahr', 'Turniere', 'kalender']];
  A.start({
    worte: { da: 'Gemerkt. Das Spiel steht unter „Heute“.', weg: 'Nicht mehr gemerkt. Einen Kalendereintrag löschst du im Kalender.', merk: 'gemerkten' },
    tabs: { heute: { sicht: heute }, spiele: { sicht: spiele }, rang: { sicht: rang }, jahr: { sicht: jahr } },
    seiten: { spiel: spielSeite, spieler: spielerSeite, einstellungen: A.einstellungen, woerter: A.woerter },
    rahmen: inhalt => `<header class="kopf">${A.seite ? knopf('zurueck', `${zeichen('zurueck')}Zurück`, { c: 'zurueck' }) : '<p class="marke">Aufschlag</p>'}${A.seite && A.seite.art === 'einstellungen' ? '' : knopf('einstellungen', `${zeichen('zahnrad')}<span>Einstellungen</span>`, { c: 'zahn' })}</header>
      <main data-inhalt class="s-${A.seite ? A.seite.art : A.tab}">${!A.seite && A.tab === 'heute' ? '' : A.hinweisMoment()}${inhalt}</main>
      <nav aria-label="Bereiche">${TABS.map(([id, n, z]) => knopf('tab', `${zeichen(z)}<span>${n}</span>`, { c: `tab${!A.seite && A.tab === id ? ' da' : ''}`, id })).join('')}</nav>`,
  });
})();
