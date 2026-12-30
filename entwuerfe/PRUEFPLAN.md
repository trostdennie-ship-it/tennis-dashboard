# Prüfplan

Vor dem Bau festgelegt am 30.12.2026. Gemessen werden die alte App, Entwurf A und Entwurf B mit denselben Aufgaben und Werten.

## 1. Kernaufgaben
Jede Aufgabe startet auf der Startseite. Gezählt werden Tippen bis zur Antwort (automatisch am laufenden Entwurf) und Treffer beim ersten Tipp. Den ersten Tipp geben simulierte Testpersonen ab: Prüfer, die nur Bildschirmfotos und die Aufgabe sehen, nicht den Code. Das ersetzt keinen Test mit echten Menschen.

| Nr | Aufgabe | Ziel |
|---|---|---|
| K1 | Wann spielt Zverev als Nächstes (deutsche Zeit)? | 0 Tipps |
| K2 | Auf welchem Sender kommt das Spiel, und kann ich ihn empfangen? | höchstens 1 Tipp |
| K3 | Lass dich an das Spiel erinnern. | höchstens 2 Tipps |
| K4 | Sieh nach, ob Zverev gewonnen hat, ohne vorher verraten zu bekommen, wie es ausging. | höchstens 1 Tipp, vorher kein Ergebnis im Seitentext |
| K5 | Welchen Platz hat Eva Lys in der Weltrangliste? | höchstens 2 Tipps oder 1 Tipp und Suche |
| K6 | Wann beginnt Wimbledon 2027 und wo läuft es? | höchstens 2 Tipps |
| K7 | Was heißt „Tie-Break“? | höchstens 2 Tipps |

Bestanden: alle Aufgaben im Ziel, erster Tipp mindestens 85 % richtig, besser als die alte App.

## 2. Bedienbarkeit, automatisch
Alle Ansichten, Breiten 320, 390, 430 und 1440 px, Schriftgröße normal und größte Stufe.
- Kontrast mindestens 4,5:1, große Schrift 3:1, 0 Verstöße
- Tippflächen mindestens 48 × 48 px, 0 Verstöße
- Kein Text unter 15 px, Fließtext ab 17 px
- Kein seitliches Überlaufen, kein abgeschnittener Text
- Mit Tastatur bedienbar, Fokus sichtbar, reduzierte Bewegung ohne Verlust
- 0 Fehler in der Konsole

## 3. Datenwahrheit
- Rangliste der Damen gegen die offizielle WTA-Liste vom 28.12.2026: Top 20, Rang und Punkte, 100 %
- 30 Ergebnisse aus 2026 gegen eine zweite Quelle (Spieldaten TennisCourtLog): 100 %
- Zeitumrechnung über beide Umstellungen der Sommerzeit: 100 %
- Nachgestellte Momente enthalten nur echte Paarungen, Zeiten und Satzergebnisse

## 4. Störfälle
Quelle nicht erreichbar, Quelle leer, Auslosung noch offen („TBD“), Uhrzeit offen, Aufgabe, kampfloser Sieg, sehr lange Namen, gleiches Turnier in beiden Feeds. Bestanden: verständlicher Hinweis, nie eine leere Seite, nie ein erfundener Stand.

## 5. Tür für neue Funktionen
Eine Funktion kommt nur hinein, wenn sie alle vier Punkte erfüllt: Beleg aus der Recherche, echte und kostenlose Datenquelle, eine Kernaufgabe wird kürzer oder erst möglich, Prüfungen 2 bis 4 bestanden.

## 6. Gestaltung
Zwei getrennte Prüfer nach Impeccable (Nielsen, 40 Punkte), ohne Kenntnis voneinander. Bestanden: beide mindestens 32, kein Befund der Stufe P0 oder P1 offen.
