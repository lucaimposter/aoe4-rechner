# AoE4 Rechner

Deutscher Rechner für Age of Empires IV: Einheiten vergleichen, Dorfbewohner verteilen und die beste Armee finden, für alle 25 Fraktionen.

## So funktioniert das Projekt

| Datei | Aufgabe |
|---|---|
| `src/index.html` | Der Rechner mit allen Texten, Strategien und Boni |
| `build/units.py` | Macht aus den Spieldaten die Einheitenliste |
| `build/combos.js` | Simuliert die besten Armeen je Fraktion |
| `build/pages.js` | Baut die Fraktionsseiten, Sitemap und Vorschautexte |
| `build.sh` | Holt die Daten und baut alles nach `dist/` |

Bei jeder Änderung und jede Nacht baut GitHub die Seite neu. Schlägt das fehl, bleibt die alte Version online.

## Was automatisch läuft und was nicht

- **Automatisch:** Einheitenwerte, Kosten, beste Armeen und Patch-Nummer.
- **Von Hand:** Strategien, Tipps, Wirtschaftsboni und die Upgrade-Liste `T` in `src/index.html`. Nach jedem Balance-Patch prüfen.

## Rechte

Age of Empires IV © Microsoft Corporation. AoE4 Rechner entstand nach Microsofts [Game Content Usage Rules](https://www.xbox.com/en-US/developers/rules) mit Inhalten aus Age of Empires IV. Es wird von Microsoft weder unterstützt noch ist es mit Microsoft verbunden. Nicht kommerziell. Spieldaten: [aoe4world/data](https://github.com/aoe4world/data). Schriften: Alegreya Sans und Grenze Gotisch (SIL Open Font License).

## Prüfung vor dem Veröffentlichen

`build/pruefen.js` läuft bei jedem Bau. Sie testet alle Pläne aller 25 Fraktionen auf Widersprüche zu den Spielregeln (zum Beispiel Nahrung für Wikinger-Dorfbewohner, Stein für ein Dorfzentrum der Mongolen). Bei einem Fehler bricht der Bau ab und die alte Version bleibt online. Neue Regeln kommen in die Liste `R`.
- **Wahrzeichen und Fähigkeiten:** `node build/abgleich.js` stellt die eigenen Texte neben die Spieldaten, auch neben die Fähigkeiten. Nach jedem Patch durchgehen.
