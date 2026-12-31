# Prüfbericht, 31. Dezember 2026

Gemessen nach `PRUEFPLAN.md`, letzter Lauf auf der fertigen Fassung.

| Prüfung | Ergebnis |
|---|---|
| Jeder Knopf in 185 Ansichten, vier Zeitpunkte | 2.714 Knopfdrücke, 0 offen |
| Zufälliges Bedienen mit Neuladen, Drehen, Netzausfall, Zeitsprüngen | 1.257 Schritte, 0 offen |
| Ganze Abläufe | 28 je Entwurf, 0 offen |
| Schriftgröße, Tippflächen, Überlauf, Kontrast (320 bis 1440 px) | 505 Prüfungen je Entwurf, 0 offen |
| Störfälle | 12 je Entwurf, 0 offen |
| Ergebnisse 2026 gegen zweite Quelle | 737 von 738 gleich |
| Erster Tipp, drei simulierte Testpersonen | 12 von 14 Aufgaben je Entwurf, gemessen an der verworfenen ersten Gestaltung, danach nicht wiederholt |
| Heuristische Bewertung nach Nielsen, Ziel 32 von 40 | **knapp verfehlt**: letzte Runde A 30 und 32, B 30 und 32, kein Befund der Stufe P0 |

Die Prüfer sind KI-Agenten ohne Kenntnis voneinander und früherer Noten. Nach der letzten Bewertung behoben: doppelter Hauptknopf „Kalender öffnen“, Hinweiszeile der Vorführung über dem Bild, unruhiger Grund hinter der Schrift in A, Uhrzeit groß auf der Spielseite von A, Unsicherheit beim Sender in der fetten Zeile, gestrecktes Turnierbild in B, Reihenfolge nach „Rückgängig“, aktiver Bereich für Bildschirmleser. Danach liefen alle automatischen Prüfungen erneut, eine neue Bewertung nicht.

Bewusst offen: Ob der Kalendereintrag wirklich angelegt wurde, kann eine Webseite nicht prüfen. Eine automatische Erinnerung für jedes Spiel der Lieblinge bräuchte Mitteilungen über einen eigenen Dienst.

## Offen
- Nur Chromium geprüft. iPhone mit Safari, Kalender und Sprachausgabe am Gerät fehlen.
- Kein Test mit echten Menschen.
- Datenquelle ist inoffiziell und kann sich ändern. United Cup ohne einzelne Spiele.
- Ergebnisse von Spielern, die weder Liebling noch gemerkt sind, stehen offen da. Das ist Absicht.

Wiederholen: lokalen Server auf Port 8011 im Projektordner starten, dann `node werkzeug/pruefung.js <a|b> <aufgaben|bedienung|stoerung>` und `node werkzeug/klicktest.js <a|b> <knoepfe|zufall|ablauf> [Zeitpunkt oder Startzahl]`.
