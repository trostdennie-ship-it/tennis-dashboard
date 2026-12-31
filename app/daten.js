/* Gepflegte Angaben: Saison 2027, Sender in Deutschland, Tennis-Wörter.
   Stand der Senderangaben: Oktober 2026 (fifthset.app, tennisheute.com, sky.de).
   Termine: Turnierseiten und tennismajors.com, Dezember 2026. */
(function (root) {
  const SENDER = {
    euro:  { name: 'Eurosport\u00a01', frei: true },
    joyn:  { name: 'Joyn und ProSieben MAXX', kurz: 'Joyn', frei: true },
    df1:   { name: 'DF1', frei: true },
    tch:   { name: 'Tennis Channel', frei: true },
    hbo:   { name: 'HBO Max oder discovery+', kurz: 'HBO Max' },
    sky:   { name: 'Sky oder WOW', kurz: 'Sky, WOW' },
    prime: { name: 'Prime Video' },
    dazn:  { name: 'DAZN' },
    spe:   { name: 'Sporteurope.TV' },
  };

  // alle: zeigt alle Spiele. auswahl: zeigt nur ausgewählte Spiele.
  const TV = {
    ao:     { alle: ['hbo'], auswahl: ['euro', 'dazn'] },
    rg:     { alle: ['hbo'], auswahl: ['euro', 'dazn'], offen: 'Für 2027 noch nicht von allen Quellen bestätigt.' },
    wim:    { alle: ['prime'], auswahl: [] },
    uso:    { alle: ['sky', 'spe'], auswahl: [] },
    tour:   { alle: ['sky'], auswahl: [] },
    muc:    { alle: ['sky'], auswahl: ['joyn'], offen: 'Angabe nach 2026, 2027 noch nicht veröffentlicht.' },
    ham:    { alle: ['sky'], auswahl: ['df1'], offen: 'Angabe nach 2026, 2027 noch nicht veröffentlicht.' },
    hal:    { alle: ['sky'], auswahl: ['euro', 'joyn'], offen: 'Angabe nach 2026, 2027 noch nicht veröffentlicht.' },
    davis:  { alle: ['tch'], auswahl: [] },
    laver:  { alle: [], auswahl: ['euro', 'joyn'], offen: 'Angabe nach 2026, 2027 noch nicht veröffentlicht.' },
  };

  // belag: hart, sand, rasen, nacht (Halle und Abendturniere)
  const S = (id, name, ort, von, bis, belag, tv, mehr) => ({ id, name, ort, von, bis, belag, tv, ...mehr });
  const SAISON = [
    S('uc',  'United Cup', 'Perth und Sydney', '2027-01-01', '2027-01-10', 'hart', 'tour', { art: 'Länderwettbewerb' }),
    S('bri', 'Brisbane', 'Brisbane', '2027-01-03', '2027-01-10', 'hart', 'tour', { feed: /brisbane/i }),
    S('ao',  'Australian Open', 'Melbourne', '2027-01-17', '2027-01-31', 'hart', 'ao', { feed: /australian open/i, slam: true,
      zeiten: 'Gespielt wird bei uns nachts ab etwa 1 Uhr, die Abendspiele laufen hier ab 9 Uhr früh.', finale: 'Finale Damen Sa., 30. Januar. Finale Herren So., 31. Januar.' }),
    S('dc1', 'Davis Cup, 1. Runde', 'mehrere Orte', '2027-02-05', '2027-02-07', 'nacht', 'davis', { art: 'Länderwettbewerb' }),
    S('iw',  'Indian Wells', 'Kalifornien', '2027-03-03', '2027-03-14', 'hart', 'tour', { feed: /indian wells|bnp paribas open/i }),
    S('mia', 'Miami', 'Florida', '2027-03-17', '2027-03-28', 'hart', 'tour', { feed: /miami/i }),
    S('mc',  'Monte Carlo', 'Monaco', '2027-04-04', '2027-04-11', 'sand', 'tour', { feed: /monte.?carlo/i }),
    S('muc', 'München', 'Herren', '2027-04-12', '2027-04-18', 'sand', 'muc', { feed: /munich|bmw open/i, de: true }),
    S('stw', 'Stuttgart', 'Damen, in der Halle', '2027-04-12', '2027-04-18', 'sand', 'tour', { feed: /porsche|stuttgart/i, de: true }),
    S('mad', 'Madrid', 'Spanien', '2027-04-21', '2027-05-02', 'sand', 'tour', { feed: /madrid/i }),
    S('rom', 'Rom', 'Italien', '2027-05-05', '2027-05-16', 'sand', 'tour', { feed: /rome|internazionali/i }),
    S('ham', 'Hamburg', 'Herren, Rothenbaum', '2027-05-16', '2027-05-22', 'sand', 'ham', { feed: /hamburg/i, de: true }),
    S('rg',  'French Open', 'Paris', '2027-05-23', '2027-06-06', 'sand', 'rg', { feed: /roland garros|french open/i, slam: true,
      zeiten: 'Gleiche Uhrzeit wie bei uns: tagsüber ab 11 Uhr, abends ab etwa 20:15 Uhr.', finale: 'Finale Damen Sa., 5. Juni. Finale Herren So., 6. Juni.' }),
    S('stm', 'Stuttgart', 'Herren, Weissenhof', '2027-06-07', '2027-06-13', 'rasen', 'tour', { feed: /boss open|stuttgart/i, de: true }),
    S('hal', 'Halle', 'Herren, Westfalen', '2027-06-14', '2027-06-20', 'rasen', 'hal', { feed: /halle|terra wortmann/i, de: true }),
    S('ber', 'Berlin', 'Damen', '2027-06-14', '2027-06-20', 'rasen', 'tour', { feed: /berlin/i, de: true }),
    S('bad', 'Bad Homburg', 'Damen', '2027-06-20', '2027-06-26', 'rasen', 'tour', { feed: /homburg/i, de: true }),
    S('wim', 'Wimbledon', 'London', '2027-06-28', '2027-07-11', 'rasen', 'wim', { feed: /wimbledon/i, slam: true,
      zeiten: 'London ist eine Stunde zurück: Außenplätze ab 12 Uhr, Centre Court ab 14:30 Uhr unserer Zeit.', finale: 'Finale Damen Sa., 10. Juli. Finale Herren So., 11. Juli.' }),
    S('haw', 'Hamburg', 'Damen, Rothenbaum', '2027-07-12', '2027-07-18', 'sand', 'tour', { de: true }),
    S('can', 'Toronto und Montreal', 'Kanada', '2027-08-01', '2027-08-11', 'hart', 'tour', { feed: /canad|national bank|toronto|montreal/i }),
    S('cin', 'Cincinnati', 'Ohio', '2027-08-12', '2027-08-22', 'hart', 'tour', { feed: /cincinnati/i }),
    S('uso', 'US Open', 'New York', '2027-08-29', '2027-09-12', 'nacht', 'uso', { feed: /us open/i, slam: true,
      zeiten: 'New York ist sechs Stunden zurück: tagsüber ab 17 Uhr, Abendspiele ab etwa 1 Uhr nachts unserer Zeit.', finale: 'Finale Damen Sa., 11. September. Finale Herren So., 12. September.' }),
    S('dc2', 'Davis Cup, 2. Runde', 'mehrere Orte', '2027-09-17', '2027-09-19', 'nacht', 'davis', { art: 'Länderwettbewerb' }),
    S('lav', 'Laver Cup', 'Los Angeles', '2027-09-24', '2027-09-26', 'nacht', 'laver', { feed: /laver/i, art: 'Europa gegen den Rest der Welt' }),
    S('sha', 'Shanghai', 'China', '2027-10-06', '2027-10-17', 'hart', 'tour', { feed: /shanghai/i }),
    S('par', 'Paris', 'Herren, in der Halle', '2027-11-01', '2027-11-07', 'nacht', 'tour', { feed: /paris masters|rolex paris/i }),
    S('wtf', 'WTA Finals', 'Charlotte, die besten acht Damen', '2027-11-08', '2027-11-14', 'nacht', 'tour', { feed: /wta finals/i }),
    S('atf', 'ATP Finals', 'Turin, die besten acht Herren', '2027-11-14', '2027-11-21', 'nacht', 'tour', { feed: /atp finals/i }),
    S('dcf', 'Davis Cup, Endrunde', 'Bologna', '2027-11-22', '2027-11-28', 'nacht', 'davis', { art: 'Länderwettbewerb' }),
  ];

  const WOERTER = [
    ['Satz', 'Wer zuerst sechs Spiele hat und dabei zwei vorn liegt, gewinnt den Satz. Damen brauchen zwei Sätze zum Sieg, Herren bei den vier großen Turnieren drei.'],
    ['Tie-Break', 'Steht es im Satz 6:6, entscheidet eine kurze Verlängerung. Wer zuerst sieben Punkte hat und zwei vorn liegt, gewinnt den Satz 7:6.'],
    ['Aufschlag', 'Der Ball, mit dem jeder Punkt beginnt. Ein Spiel lang schlägt immer dieselbe Person auf.'],
    ['Break', 'Ein Spiel gewinnen, in dem die andere Seite aufschlägt. Ein Break entscheidet oft den ganzen Satz.'],
    ['Breakball', 'Noch ein Punkt fehlt zum Break.'],
    ['Einstand', 'Beide haben 40. Jetzt braucht man zwei Punkte hintereinander, um das Spiel zu gewinnen.'],
    ['Ass', 'Ein Aufschlag, den die andere Seite gar nicht berührt. Gibt sofort einen Punkt.'],
    ['Doppelfehler', 'Beide Aufschlagversuche gehen daneben. Der Punkt geht an die andere Seite.'],
    ['Matchball', 'Noch ein Punkt fehlt zum Sieg.'],
    ['Gesetzt', 'Die Besten der Rangliste bekommen eine Nummer und werden so verteilt, dass sie erst spät aufeinandertreffen.'],
    ['Aufgabe', 'Jemand kann nicht weiterspielen, meist verletzt. Die andere Seite ist damit weiter.'],
    ['Kampflos', 'Das Spiel fällt aus, weil jemand nicht antreten kann. Die andere Seite ist damit weiter.'],
    ['Achtelfinale', 'Noch 16 sind dabei. Danach kommen Viertelfinale, Halbfinale und Finale.'],
    ['Grand Slam', 'Die vier größten Turniere des Jahres: Melbourne, Paris, London und New York.'],
    ['Weltrangliste', 'Punkte aus den letzten zwölf Monaten. Wer ein Turnier nicht so gut spielt wie im Vorjahr, verliert Punkte.'],
  ];

  // Neue Adresse der App, mit / am Ende. Sobald sie hier steht, schickt die alte GitHub-Adresse alle dorthin.
  const ADRESSE = 'https://aufschlag.pages.dev/';

  // Die Quelle liefert nur Platz 1 bis 150. Deutsche dahinter aus der offiziellen WTA-Liste vom 28.12.2026.
  const RANG_ZUSATZ = { stand: '2026-12-28', wta: [[176, 'Eva Lys', '5260'], [193, 'Laura Siegemund', '1881']] };

  const SIEGER_2026 = { ao: ['Carlos Alcaraz', 'Elena Rybakina'], rg: ['Alexander Zverev', 'Mirra Andreeva'], wim: ['Jannik Sinner', 'Linda Noskova'], uso: ['Alexander Zverev', 'Elena Rybakina'] };

  root.Daten = { ADRESSE, SIEGER_2026, RANG_ZUSATZ, SENDER, TV, SAISON, WOERTER, STAND_TV: 'Oktober 2026' };
})(typeof window !== 'undefined' ? window : globalThis);
