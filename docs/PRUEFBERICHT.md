# Prüfbericht, 31. Dezember 2026

Gemessen nach `PRUEFPLAN.md`, letzter Lauf auf der fertigen Fassung.

| Prüfung | Ergebnis |
|---|---|
| Jeder Knopf in 90 Ansichten, vier Zeitpunkte | 1.232 Knopfdrücke, 0 offen |
| Zufälliges Bedienen mit Neuladen, Drehen, Netzausfall, Zeitsprüngen | 570 Schritte, 0 offen |
| Ganze Abläufe | 28, 0 offen |
| Schriftgröße, Tippflächen, Überlauf, Kontrast (320 bis 1440 px) | 505 Prüfungen, 0 offen |
| Störfälle und Öffnen aus dem Hintergrund | 18, 0 offen |
| Installieren, Start ohne Netz, Umstieg von der alten App, neue Fassungen, Umzug auf eine neue Adresse | 36 Prüfungen, 0 offen |
| Echte Daten vom 31.12.2026 | geladen, Rangliste und spielfreier Tag richtig dargestellt. An diesem Tag gab es keine Spiele. |
| Ergebnisse 2026 gegen zweite Quelle | 737 von 738 gleich |
| Erster Tipp, drei simulierte Testpersonen | 12 von 14 Aufgaben, gemessen an einer früheren Gestaltung, danach nicht wiederholt |
| Heuristische Bewertung nach Nielsen, Ziel 32 von 40 | **knapp verfehlt**: letzte Runde 30 und 32, kein Befund der Stufe P0. Befunde danach behoben, nicht neu bewertet. |

Die Prüfer sind KI-Agenten ohne Kenntnis voneinander und früherer Noten.

Bewusst offen: Ob der Kalendereintrag wirklich angelegt wurde, kann eine Webseite nicht prüfen. Eine automatische Erinnerung für jedes Spiel der Lieblinge bräuchte Mitteilungen über einen eigenen Dienst.

## Offen
- Auf dem iPhone kann der Knopf „Erinnern“ in der installierten App wirkungslos sein: Nutzer melden, dass Downloads dort ohne Hinweis ausbleiben ([WebKit 275288](https://bugs.webkit.org/show_bug.cgi?id=275288), [Apple-Forum](https://developer.apple.com/forums/thread/744029)). Am Gerät prüfen.
- Nur Chromium geprüft. iPhone mit Safari und Kalender am Gerät fehlen.
- Kein Test mit echten Menschen.
- Datenquelle ist inoffiziell und kann sich ändern. United Cup ohne einzelne Spiele.
- Ergebnisse von Spielern, die weder Liebling noch gemerkt sind, stehen offen da. Das ist Absicht.

Wiederholen: lokalen Server auf Port 8011 im Projektordner starten, dann `node werkzeug/pruefung.js <aufgaben|bedienung|stoerung>` und `node werkzeug/klicktest.js <knoepfe|zufall|ablauf> [Zeitpunkt oder Startzahl]` und `ALT=<Ordner der alten App> node werkzeug/installation.js`.
