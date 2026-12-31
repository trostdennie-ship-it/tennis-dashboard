# Gestaltung, Aufschlag 2027

Gilt für beide Entwürfe in `entwuerfe/`. Die App ist ein Werkzeug: Sie beantwortet zuerst eine Frage, wann das nächste wichtige Spiel läuft und wo.

## Regeln für beide
- Eine Aussage je Ansicht, genau ein farbiger Hauptknopf.
- Grundschrift 17 bis 18 px, nichts unter 15 px, drei Schriftstufen. Tippflächen ab 48 px. Kontrast ab 4,5:1.
- Zeiten immer in deutscher Zeit. Spiele zwischen 0 und 6 Uhr stehen unter „In der Nacht zu …“.
- Spielstand und Ergebnis von Lieblingen und gemerkten Spielen bleiben bis 36 Stunden nach Beginn verdeckt, auch über spätere Paarungen. Läuft das nächste Spiel schon, stehen dessen Namen da, sonst würde man es verpassen.
- Die App behauptet nichts, was sie nicht weiß. Der Kalender öffnet einen Eintrag, bestätigen muss man ihn selbst.
- Bewegung zeigt Herkunft und Rückmeldung, höchstens 0,38 s, dazu je Entwurf genau ein großer Auftritt von rund 1 s beim Start, nie eine Endlosschleife. Mit „Bewegung reduzieren“ bleibt nur die Blende.

## Gemeinsame Richtung
Schwarzer Grund, ein starkes Tennisbild, das nach unten in Schwarz ausläuft, darauf eine sehr große Zahl. Weiche dunkle Karten mit Flaggen und Satzergebnis. Genau eine Akzentfarbe je Entwurf.

| Vorbild | Übernommenes Muster | Grund |
|---|---|---|
| [Tennis-Buchung, uix.vikram](https://pin.it/zE1Zc2xZE) | Langzeitfoto, Satz klein, riesig, klein, dunkles Glas mit heller Kante, ein blauer Knopf | Die Uhrzeit ist die Antwort und darf so groß sein |
| [Wett-App mit leuchtendem Ball](https://pin.it/619xTMUZs) | schwarzer Ball mit leuchtender Naht als einziges Objekt | sofort Tennis, ohne Person |
| [Sport-App mit Spielerkarten](https://pin.it/4TcLi0tsp) | Karte mit Flagge, Name, großer Zahl, Tagesleiste | Weltrang auf einen Blick |
| [Rally, Live-Tennis](https://pin.it/6j7M3s5T0) | Spielkarten mit Flaggen, gewonnene Sätze in Ballgrün | Ergebnis lesbar ohne Regelkenntnis |

Bewusst anders: keine Fotos echter Spieler und keine Turnierlogos (Bild- und Markenrechte), größere Schrift und Tippflächen als die Vorbilder.

## A, Langzeit
Schwarz `#000000`, Blau `#2563f0` nur für Hauptknopf und Auswahl, dunkles Glas mit 20 px Unschärfe und verlaufender Lichtkante, Radius 32. Schrift: Geist. Vier Fotos nach Belag des laufenden Turniers. Der große Auftritt: Das Foto zieht aus der Unschärfe scharf.

## B, Matchball
Blauschwarz `#04070b`, Karten `#0f151d`, Ballgrün `#cdf63f` mit dunkler Schrift für Hauptknopf, Uhrzeit und gewonnene Sätze. Schrift: Figtree. Nur auf der Startseite gibt es ein Band zum Wischen, sonst steht alles untereinander. Der große Auftritt: Die Naht geht an.

Bilder: mit Gemini erzeugt, Personen erfunden und unkenntlich. Schriften: SIL Open Font License, Texte in `entwuerfe/shared/font/`. Flaggen: [circle-flags](https://github.com/HatScripts/circle-flags), MIT. Zeichen: Lucide, ISC. Für Russland und Belarus steht wie auf der Tour eine neutrale Scheibe.
