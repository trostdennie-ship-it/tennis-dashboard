# Aufschlag

**App: https://aufschlag.pages.dev**

Tennis auf einen Blick: wann die eigenen Lieblinge spielen, wo es in Deutschland läuft und wie es ausging, ohne dass das Ergebnis verraten wird. Deutsche Zeiten, große Schrift, ohne Konto, ohne Werbung, ohne Kosten.

## Aufs Handy holen
- **iPhone:** Seite in Safari öffnen, auf Teilen tippen, dann „Zum Home-Bildschirm“.
- **Android:** Seite in Chrome öffnen, im Menü „App installieren“.

Danach startet die App auch ohne Internet und zeigt dann den letzten Stand mit Uhrzeit. Eine neue Fassung lädt im Hintergrund und erscheint beim nächsten Öffnen.

## Aufbau
Reines HTML, CSS und JavaScript, kein Bauschritt, keine fremden Bibliotheken.

| Datei | Inhalt |
|---|---|
| `app/daten.js` | Turniere 2027, Sender, Tennis-Wörter. **Hier wird von Hand gepflegt.** |
| `app/kern.js` | Daten holen, Zeiten, Verdecken, Sätze |
| `app/app.js` | Steuerung, Speichern, Navigation |
| `app/ansicht.js`, `app/stil.css` | Ansichten und Gestaltung |
| `app/momente.js` | echte Spieltage zum Vorführen und mitgelieferte Rangliste |
| `sw.js` | Betrieb ohne Netz |

## Veröffentlichen
1. Ändern, dann `node werkzeug/fassung.mjs`. Das trägt Dateiliste und neue Fassung in `sw.js` ein, sonst sehen installierte Apps die Änderung nicht.
2. Prüfen (siehe unten).
3. Auf `main` bringen. Cloudflare Pages veröffentlicht von dort (kein Bauschritt, Ausgabeordner leer). GitHub Pages bleibt an, damit die alte Adresse weiterleitet.

**Umzug auf eine neue Adresse:** `ADRESSE` in `app/daten.js` ändern, erst wenn die neue Adresse antwortet. Damit schickt die alte GitHub-Adresse alle weiter und gibt Lieblinge, Sender und Schriftgröße im Link mit. Installierte Apps zeigen einen Hinweis.

## Vorführen
`index.html#m=abend` zeigt einen echten Spieltag der Australian Open 2026. Weitere: `jetzt`, `morgen`, `finale`. Gespeichert wird dabei nichts.

## Prüfen
Server im Projektordner auf Port 8011 starten (`python3 -m http.server 8011`), Playwright nötig.

- `AXE=<axe.min.js> node werkzeug/pruefung.js [aufgaben|bedienung|stoerung]`
- `node werkzeug/klicktest.js <knoepfe|zufall|ablauf> [Moment oder Startzahl]`
- `node werkzeug/installation.js` für Installieren, Start ohne Netz und neue Fassungen
- `node werkzeug/fassung.mjs --pruefen`

Ergebnisse und Grenzen: `docs/PRUEFBERICHT.md`. Gestaltung: `docs/DESIGN.md`.

## Daten
Spiele, Ergebnisse und Rangliste kommen direkt von ESPN. Die Schnittstelle ist nicht offiziell dokumentiert und kann sich ändern. Fällt sie aus, zeigt die App den letzten Stand und sagt das. Senderangaben und Termine sind von Hand gepflegt, der Stand steht in den Einstellungen.
