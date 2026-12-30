# Prüfbericht, 30. Dezember 2026

Gemessen nach `PRUEFPLAN.md`, letzter Lauf auf der fertigen Fassung.

| Prüfung | Ergebnis |
|---|---|
| Jeder Knopf in 184 Ansichten, vier Zeitpunkte | 2.596 Knopfdrücke, 0 offen |
| Zufälliges Bedienen mit Neuladen, Drehen, Netzausfall, Zeitsprüngen | 2.520 Schritte, 0 offen |
| Ganze Abläufe | 26 je Entwurf, 0 offen |
| Schriftgröße, Tippflächen, Überlauf, Kontrast (320 bis 1440 px) | 505 Prüfungen je Entwurf, 0 offen |
| Störfälle | 12 je Entwurf, 0 offen |
| Ergebnisse 2026 gegen zweite Quelle | 737 von 738 gleich |
| Erster Tipp, drei simulierte Testpersonen | 12 von 14 Aufgaben je Entwurf in Runde 1 |
| Heuristische Bewertung nach Nielsen, Ziel 32 von 40 | **nicht erreicht**: letzte Runde A 28 und 28, B 28 und 27 |

Nach der letzten Bewertung behoben: offener Spielstand laufender Spiele, Datum bei Nachtspielen, zu frühe Bestätigung der Erinnerung, Text zur Fernsehangabe, Sender unter dem Spielfeld, unvollständige Liste auf der Startseite von A, Zahlenfolge in B. Danach liefen die automatischen Prüfungen erneut, eine neue Bewertung nicht.

## Offen
- Nur Chromium geprüft. iPhone mit Safari, Kalender und Sprachausgabe am Gerät fehlen.
- Kein Test mit echten Menschen.
- Datenquelle ist inoffiziell und kann sich ändern. United Cup ohne einzelne Spiele.
- Ergebnisse von Spielern, die weder Liebling noch gemerkt sind, stehen offen da. Das ist Absicht.

Wiederholen: lokalen Server auf Port 8011 im Projektordner starten, dann `node werkzeug/pruefung.js <a|b> <aufgaben|bedienung|stoerung>` und `node werkzeug/klicktest.js <a|b> <knoepfe|zufall|ablauf> [Zeitpunkt oder Startzahl]`.
