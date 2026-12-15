# Mountain Radar — Styleguide

## Produktname

Mountain Radar

## Claim

ALPINE RISK INTELLIGENCE

## Slogan

Know before you go.

---

# Designprinzip

Mountain Radar setzt auf klare, robuste visuelle Sprache für alpine Sicherheit und schnelle Orientierung im Gelände. Das Design soll Vertrauen, Präzision und Einsatzfähigkeit vermitteln — ohne unnötige Dekoration oder visuelle Überladung.

Die primäre Perspektive ist geografisch und praktisch: Nutzer müssen auf einen Blick erkennen, welche Risiken, Einschränkungen oder Hinweise in einem Gebiet relevant sind.

---

# Farbsystem

## Primärfarben

- Deep Alpine Blue: `#16324F`
- Mountain Green: `#2F6B4F`

### Verwendung

- Deep Alpine Blue: Hauptfarbe für Navigation, Kartenrahmen, UI-Elemente, Header, aktive Zustände
- Mountain Green: sekundäre Akzentfarbe für positive Zustände, grüne Hinweise, Überschriften oder unterstützende Elemente

## Warnfarben

- Gelb
- Orange
- Rot
- rot-schwarz-karriert

### Verwendung

- Gelb: vorsichtige Hinweise, allgemeine Warnung, moderate Risikobewertung
- Orange: erhöhter Handlungsbedarf, Bereich mit begrenzter Sicherheit
- Rot: kritische Risiken, Sperrungen, hohe Relevanz
- rot-schwarz-karriert: besonders hohe Gefahr, Sperrungen, eingeschränkte Sicherheit, kritische Zustände mit klarer Signalwirkung

### Beispiel für Warnstufen

- `#F3C94B` (Gelb)
- `#E67E22` (Orange)
- `#C62828` (Rot)
- rot-schwarz-karriert als Sonderdarstellung für kritische oder aktive Gefahrenbereiche

---

# Typografie

## Grundsatz

Typography soll technisch, klar und lesbar bleiben. Die Sprache ist deutschsprachig. Die Gestaltung orientiert sich an kartentauglicher Lesbarkeit, nicht an Editorial-Design.

## Empfohlene Richtlinien

- Überschriften: kompakt, klar, semibold oder bold
- Fließtext: leicht lesbar, hohe Kontrastwerte
- UI-Labels: kurz, prägnant, ohne Über- oder Untertreibung
- Kartentexte: möglichst kurz, nur im notwendigen Kontext sichtbar

## Typografische Hierarchie

- H1: starke Karten-/Produktüberschrift, klar, auffällig
- H2: Sekundäre Überschrift, Ebene / Abschnitt
- H3: Filter- und Panelüberschriften
- Body: Standardtext in Karten- und Panel-UI
- Caption / Meta: kleine Hinweise, Quell- oder Statusinformationen

## Empfehlung für UI

- Schriftfamilie: **Inter** (variable, SIL OFL 1.1), selbst gehostet unter `vendor/inter/`. Keine Google Fonts und kein externes Schrift-CDN. Fallback: `system-ui`, `Segoe UI`, `Roboto`, `Arial`, sans-serif
- klare Zeilenabstände
- kurze Textblöcke in Popups, Panels und Legenden

---

# Kartenstil

## Ziel

Die Karte soll als operative Arbeitsfläche dienen. Sie darf nicht überladen wirken, sondern muss geographische Orientierung und Informationspriorisierung schnell ermöglichen.

## Stilmerkmale

- ruhige Basisfarben für Hintergrundkarten (seit D12 per Sättigungsfilter, siehe „Gedämpfte Kartenoptik“)
- hohe Lesbarkeit von Labels und Linien
- klare Trennung zwischen Layern und Objekten
- visuelle Signale nur dort, wo sie für Sicherheit und Nutzung relevant sind

## Basiskarten

Im Menü „Karten & Layer“ (Abschnitt „Basiskarte“, `js/layers.js`, Kachelebenen in `js/map.js`), Name und darunter Quelle:

- **Straßenkarte** (OpenStreetMap), Standardansicht
- **Topokarte** (OpenTopoMap, Höhenlinien) für bergbezogene Orientierung und Gelände-Referenz
- **Outdoorkarte** (Freemap, Wanderwege)
- **Karte Österreich** und **Luftbild Österreich** (basemap.at, Luftbild 30 cm), nur Österreich mit Randgebieten

Dazu kommen als Layer über der Basiskarte: **Schummerung Österreich** (Gelände 1 m) und **Schummerung Oberfläche** (Bäume und Gebäude 1 m), beide basemap.at und per Multiplikation über die Basiskarte gelegt (`.mr-relief`), sowie **Hangneigung Schweiz** und **Sonne und Schatten Schweiz** (swisstopo, nur Schweiz).

## Kartenlogik

- Funktionale Informationen haben Vorrang vor dekorativen Kartenelementen
- Warnungen werden farblich und durch Muster sofort erfassbar
- Layer werden als separate Ebenen strukturiert, nicht als überlagerte „Visuelle Massen“
- Kartenbezogene Filter werden ausschließlich über das Menü „Karten & Layer“ gesteuert (Abschnitte „Filter …“). Die Seitenleiste enthält keine Filterschalter und kein eigenes Suchfeld (seit UX2 entfernt); gesucht wird nur über die globale Suche im Header (`#gs`, siehe „Globale Suche“).

## Benennung (UX5)

- Im Menü und in der Oberfläche heißt es **„Layer“**, nicht „Overlay“; der Abschnitt der Grundkarte heißt „Basiskarte“ (nicht „Kartenstil“) und steht vor „Layer“, weil die Basiskarte unten liegt.
- Der Name sagt zuerst, was die Karte ist (Straßenkarte, Topokarte); die Quelle steht in der zweiten Zeile und stimmt mit der Namensnennung überein.
- In Bezeichnungen (Menü, Legende, Filter, Datenstatus-Leiste) steht **„&“** („Sperrungen & Hinweise“, „Karten & Layer“), im Fließtext **„und“** („Sperrungen und Hinweise“). Die Namen der Layer sind in Menü, Filter, Legende und Datenstatus-Leiste gleich.

---

# Buttons

## Grundsatz

Buttons sollten klar, gedrungener und robust wirken. Sie müssen auf der Karte und im UI schnell erkennbar sein, auch bei Nutzung im Gelände.

## Stilrichtlinien

- runde bis leicht abgerundete Ecken
- klare, gut lesbare Beschriftung
- starke Kontraste auf primären und sekundären Aktionen
- minimaler aber deutlich wahrnehmbarer Hover-/Active-State

## Variationen

### Primärbutton

- Hintergrund: Deep Alpine Blue `#16324F`
- Text: Weiß
- Fokus: hoher Kontrast

### Sekundärbutton

- Hintergrund: Mountain Green `#2F6B4F`
- Text: Weiß
- Einsatz: positive oder unterstützende Aktionen

### Warnbutton

- Hintergrund: Rot oder Warnfarbe entsprechend Funktion
- Text: Weiß
- Einsatz: Kritische Hinweise, Sperrungen, harte Warnungen

## Verhalten

- aktive Zustände sollen visuell sichtbar sein
- keine unnötig großen Schlagschatten oder zu weiche Erscheinung
- Buttons müssen auf der Karte ebenfalls gut nutzbar sein

---

# Layerfarben

Die Layerfarben müssen schnell verständlich und im Kartenkontext gut sichtbar sein. Die Farbwahl unterstützt - je nach Layer - die Bedeutung von Risiken, Schutzgebieten oder anderen Informationen.

## Typische Layerfarben

- Schutzgebiete: abgestufte Grün- und Blauvarianten mit klaren Kategorienfarben
- Sperrungen / Warnungen: Gelb, Orange, Rot, rot-schwarz-karriert
- Wetter / Standort: ruhige, neutrale Kartenfarben mit strukturierter Akzentfarbe
- Basismaps: dezent und neutral

## Lawinengefahrenstufen (Ausnahme)

Die Lawinenlage verwendet die offiziellen Farben der Europäischen Gefahrenskala, nicht die allgemeinen Warnfarben oben: 1 `#ccff66`, 2 `#ffff00`, 3 `#ff9900`, 4 `#ff0000`, 5 `#ff0000` mit rot-schwarzem Schachbrett. Wiedererkennung und Sicherheit gehen vor Konsistenz. Der SLF-Hinweis `fill` nennt für Stufe 5 die Farbe `#800000`; einheitlich gilt das Schachbrett (EAWS). Teilstufen der Schweiz werden als Zusatz zur Stufenzahl geschrieben (3-, 3=, 3+). Quelle und Begründung: [LAWINENLAGE_ANALYSE.md](LAWINENLAGE_ANALYSE.md), Abschnitt 5.

## Regeln

- gleiche Informationsarten sollten konsistent farblich kodiert sein
- Farben müssen keine Mehrdeutigkeit erzeugen
- bei Warnstufen sollte die Intensität der Farbe mit der Dringlichkeit steigen

## Beispiel

- neutral / allgemeine Information: Tiefblau oder Grautöne
- vorsichtig: Gelb
- relevant: Orange
- kritisch: Rot
- extrem / Sperrung: rot-schwarz-karriert

---

# Popupstil

## Ziel

Popups sollen kompakt, klar und handhabbar sein. Sie dienen der schnellen Erklärung eines Features oder einer Gefahr, ohne die Karte zu überladen.

## Stilmerkmale

- kompakte, lesbare Inhaltsstruktur
- klare Überschriften mit nachvollziehbaren Kategorien
- visuelle Trennung von Überschrift, Merkmalen und Warnhinweisen
- kurze Textblöcke, keine langen Textmassen

## Beispielstruktur

1. Titel oder Name des Objekts
2. Kategorie oder Typ
3. Kurzbeschreibung
4. relevante Warn- oder Regelhinweise
5. optional zusätzliche Metadaten

## Farben im Popup

- Titel / Kopfbereich: Deep Alpine Blue `#16324F`
- Akzentfarbe für Status / Kategorie: Mountain Green oder Warnfarbe je nach Dringlichkeit
- Hintergrund: hell und kontrastreich
- Text: dunkel genug für hohe Lesbarkeit

## UX-Anforderung

Popup-Inhalte müssen auf einen Blick verstanden werden, auch im mobilen Einsatz.

---

# Kartenlegenden

## Ziel

Legenden erklären die Bedeutung der Layer und Warnstufen sachlich und schnell. Sie müssen auf der Karte leicht auffindbar und visuell klar sein.

## Grundprinzipien

- wichtigste Kategorien zuerst
- kurze, konsistente Bezeichnungen
- klare Farblegende mit Symbolen oder Mustern
- kein unnötiger Text

## Typische Legendenbereiche

- Schutzgebiete
- Warnstufen
- Sperrungen und Hinweislayer
- Wetter-/Standort-Informationen

## Darstellung

- kleine Farbfelder oder Symbole mit kurzer Bezeichnung
- farblich konsistent mit Layern auf der Karte
- hohe Lesbarkeit auch auf mobilen Geräten

## Beispiel für Warnlegende

- Gelb: Hinweis / Vorsicht
- Orange: erhöhter Hinweis / Vorsicht
- Rot: kritisch / hohe Gefahr
- rot-schwarz-karriert: Sperrung / extremer Gefahrenzustand

---

# Design Tokens (seit D2)

Alle Oberflächenwerte stehen als CSS-Variablen `--mr-*` am Anfang von `style.css` (`:root`, Dunkelmodus per `prefers-color-scheme: dark` darunter). Komponenten verwenden **nur** diese Tokens und keine festen Hexwerte, Radien oder Abstände. Die bisherigen Namen (`--bg`, `--panel`, `--fg`, `--muted`, `--line`, `--accent`, `--accent-fg`, `--closure`, `--notice`, `--upcoming`, `--ok`, `--font-body`, `--font-display`) bleiben als Alias auf die neuen Tokens bestehen.

## Farben

| Token | Hell | Dunkel | Verwendung |
|---|---|---|---|
| `--mr-primary` | `#16324F` | gleich | Deep Alpine Blue: Header, Bedienfeld-Kopf, Primärbutton |
| `--mr-primary-hover` | `#17374B` | gleich | Hover von Primärflächen (Abstufung aus dem Mockup) |
| `--mr-primary-soft` | `#E6EDF4` | `#1D2D3F` | helle Tönung für Flächen: Hover in Listen und Suche, eingeschalteter Layer |
| `--mr-on-primary` | `#FFFFFF` | gleich | Text auf Primärflächen |
| `--mr-secondary` | `#2F6B4F` | gleich | Mountain Green: positive Zustände, Wetter-Pin |
| `--mr-secondary-bright` | `#1E7464` | gleich | Abstufung (Mockup-Teal) |
| `--mr-secondary-soft` | `#E7F0EB` | `#1B2D25` | helle Tönung; derzeit in keiner Regel verwendet |
| `--mr-on-secondary` | `#FFFFFF` | gleich | Text auf Sekundärflächen |
| `--mr-bg` | `#F5F7F6` | `#0E1620` | Seitenhintergrund |
| `--mr-surface` | `#FFFFFF` | `#16212C` | Karten, Panels, Eingaben |
| `--mr-line` | `#D8DEE3` | `#2A3947` | Linien, Rahmen |
| `--mr-text` | `#1B2733` | `#E6ECF1` | Fließtext |
| `--mr-text-muted` | `#566574` | `#9AA9B6` | Nebentext |
| `--mr-link` | `#16324F` | `#8DB4DB` | Links, Fokusrahmen, Auswahlelemente (Alias `--accent`) |
| `--mr-success` | `#2F6B4F` | `#6FBF98` | Status „aktuell“ (Alias `--ok`) |
| `--mr-closure` / `--mr-notice` / `--mr-upcoming` | `#C2351F` / `#B7791F` / `#3B6EA5` | `#F0705A` / `#E3A93F` / `#7FB0E3` | Warnfarben (Sperrung, Hinweis, geplant) |
| `--mr-slope-flat` / `--mr-slope-s30` / `--mr-slope-s35` / `--mr-slope-s40` | `#C5CED6` / `#E6B800` / `#E07B00` / `#C42020` | `#4A5B6B` / `#F2C500` / `#F29A2E` / `#F0554A` | Datenfarben der Neigungsklassen (unter 30°, 30° bis 35°, 35° bis 40°, über 40°) wie die Hangneigungs-Ebene; Band im Höhenprofil und Klassenfelder der Steigung entlang der Route (RI13b); nie alleiniger Träger, die Klasse steht immer als Text daneben |
| `--mr-sunshade-sun` / `-mixed` / `-shade` / `-night` | hell `#9BEBFF` / `#4FB3DE` / `#1F5C93` / `#161E2B` | dunkel `#B4F0FF` / `#43B0E0` / `#2A6CAA` / `#05080C` | Datenfarben für sonnig, gemischt, schattig und Nacht (Sonne und Schatten entlang der Route, RI15j); Blautöne von hell nach dunkel, eigene Palette: Abstand zu den Neigungsfarben, den Lawinenstufen 1 bis 4 und der Routenfarbe ΔE76 ≥ 20 (gerechnet, in Hell und Dunkel, im Test geprüft); „unbekannt“ ist gestrichelt ohne Füllung; sehr helle (sonnig, hell) und sehr dunkle (Nacht, dunkel) Felder tragen eine Umrandung in `--mr-text-muted` (6,0 : 1 bzw. 6,8 : 1 auf der Fläche); Kontrast der Füllungen zur Fläche: sonnig 1,3 : 1 hell, Nacht 1,2 : 1 dunkel (deshalb Umrandung), nie alleiniger Träger, der Zustand steht immer als Text daneben |

Die Lawinenfarben (Gefahrenstufen, siehe Abschnitt „Lawinengefahrenstufen“), die Kartenlayer-Farben in `js/` und die festen Farben der hellen Popups gehören nicht zu den Tokens und bleiben unverändert.

Kontraste (WCAG, gerechnet): Text auf Fläche hell 15,2 : 1, dunkel 13,7 : 1; Nebentext 6,0 : 1 bzw. 6,8 : 1; Link 13,1 : 1 bzw. 7,5 : 1; Weiß auf `#16324F` 13,1 : 1; Weiß auf `#2F6B4F` 6,3 : 1. Bekannte Ausnahme: `--mr-notice` (`#B7791F`) erreicht auf Weiß 3,6 : 1 (Warnfarbe, bewusst unverändert; eine dunklere Variante gibt es nicht).

## Radien, Abstände, Schatten

| Token | Wert | Verwendung heute |
|---|---|---|
| `--mr-radius-xs` / `-sm` / `-md` | 4 / 6 / 8 px | Badges / Buttons, Eingaben, Listeneinträge / Karten, Bedienfeld |
| `--mr-radius-lg` / `-xl` / `-pill` | 12 / 16 / 999 px | `-lg`: schwebende Karten, Dock, Routenmenü, Planerleiste; `-xl`: Bottom Sheet und mobiles Layer-Sheet; `-pill`: Schalter, Statuspunkte, Schilder der Wildlife-Liste |
| `--mr-space-2xs` … `-2xl` | 2 / 4 / 8 / 12 / 16 / 24 / 32 px | Seitenleiste, Karten, Header, Zeilen und Listen |
| `--mr-shadow-sm` / `-md` | siehe `style.css` | Bedienfeld (`-sm`); `-md` für schwebende Karten, Popups und Suchliste |
| `--mr-shadow-up` | `0 -4px 16px` (hell .18, dunkel .6) | Schatten nach oben für Sheets und Panels am unteren Rand |
| `--mr-scrim` | `rgba(0,0,0,.45)` (dunkel .65) | Abdunklung hinter dem mobilen Layer-Sheet |

Einzelne Zwischenwerte (6 px, 10 px, 5 px Rand) sind bewusst feste Werte.

## Typografie

| Token | Wert |
|---|---|
| `--mr-font-sans` | `"Inter", system-ui, -apple-system, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif` |
| `--mr-text-xs` / `-sm` / `-base` / `-md` / `-lg` | 12 / 13 / 14 / 15 / 16 px |
| `--mr-text-xl` / `--mr-text-display` | 22 px (Titel) / 40 px (Temperatur) |
| `--mr-leading` / `--mr-tracking-label` | 1,45 / .06em (gesperrte Großbuchstaben nur für Labels und Überschriften) |

Dateien: `vendor/inter/inter-latin-wght-normal.woff2` und `inter-latin-ext-wght-normal.woff2` (Inter 4.x als Variable Font, Gewichte 100 bis 900, über `@fontsource-variable/inter` 5.2.8), Lizenz in `vendor/inter/OFL.txt`. Die Dateien werden per `@font-face` mit `unicode-range` geladen, die lateinische Datei zusätzlich per `preload`.

---

# Komponenten (seit D3)

Gemeinsame, wiederverwendbare UI-Bausteine in `style.css`, Abschnitt „Gemeinsame Komponenten (D3)“. Sie bauen ausschließlich auf den Tokens aus „Design Tokens“ auf (keine festen Farben, Radien oder Abstände; erlaubt sind nur Linienstärken von 1–2 px und das Touchziel von 44 px). Namensschema: `.mr-<name>`, `.mr-<name>--<variante>`, `.mr-<name>__<teil>`. Jede Komponente funktioniert hell und dunkel. Sichtbare Referenz mit allen Zuständen: [design/komponenten.html](design/komponenten.html) (über einen Webserver öffnen; gehört nicht zur Anwendung).

| Komponente | Zweck | Einsatz | Abhängigkeiten |
|---|---|---|---|
| `.mr-card` (`--tight`, `--raised`) | Fläche mit Rahmen, Radius `md`, Innenabstand `md` | Seitenleistenkarten, schwebende Karten, Layer im Bedienfeld, Legendenkarte, Routenmenü, Startseite | `--mr-surface`, `--mr-line`, `--mr-text`, `--mr-radius-md`, `--mr-space-md`, `--mr-shadow-sm` |
| `.mr-label` | Mikro-Label: 12 px, gesperrte Großbuchstaben, gedämpft | Abschnittstitel, „Aktive Layer · N von M“, Namen in der Datenstatus-Leiste | `--mr-text-muted`, `--mr-text-xs`, `--mr-tracking-label` |
| `.mr-badge` (`--closure`, `--notice`, `--upcoming`, `--success`) | Kurzes Statusschild, Farbe = Rahmen = Text | Popup-Kopf, Listeneinträge, Layer („Aktiv“/„Aus“), Startseite („Noch nicht verfügbar“) | Statusfarben, `--mr-radius-xs`, `--mr-text-xs` |
| `.mr-switch` (`__track`, `__text`) | Schalter an/aus auf Basis einer echten Checkbox (`role="switch"`), Tastatur und Screenreader unverändert | Layer und Filter im Menü „Karten & Layer“ | `--mr-link`, `--mr-line`, `--mr-text-muted`, `--mr-surface`, Radien, Abstände |
| `.mr-kv` (`--stacked`, `__item`) | Beschriftung und Wert; `dt`/`dd` in zwei Spalten, oder gestapelt im Raster | Wetterwerte, Popups, Punktinfo, Routenstatistik, Wetter entlang der Route | `--mr-text-muted`, `--mr-text-xs`, Abstände |
| `.mr-segment` (`__opt`) | Auswahl genau einer Option als Radio-Gruppe (`role="radiogroup"`) | Basiskarte im Menü „Karten & Layer“, Zeitwahl „Sonne und Schatten“, Tourenplaner („Routing auf Wegen“ oder „Luftlinie“) | `--mr-primary`, `--mr-on-primary`, `--mr-link`, `--mr-bg`, `--mr-line` |
| `.mr-button` (`--primary`) | Link, der wie ein Primärbutton aussieht (Navigation, nicht Aktion auf der Karte): Deep Alpine Blue, weiße Schrift, mind. 44 px hoch, Rand `--mr-link` | Startseite („Zur Karte“) | `--mr-primary`, `--mr-primary-hover`, `--mr-on-primary`, `--mr-link`, `--mr-radius-md`, Abstände |
| Zeitwahl „Sonne und Schatten“: `.mr-sun__fields`, `.mr-sun__field`, Umschalter `.mr-segment`, Hinweis `.mr-sun__hint` | Datum, Uhrzeit oder Zeitfenster wählen, Zeitzone daneben; der Umschalter wechselt zwischen Uhrzeit und Zeitfenster, der Hinweis steht dauerhaft darunter (RI15j; Wortlaut des Hinweises in [METHODEN.md](METHODEN.md)) | Block „Sonne und Schatten“ in der Routenansicht | `--mr-text-muted`, `--mr-line`, `--mr-surface`, Abstände, `.mr-segment` |
| Block „Wann gehst du?“ (TV-2): `.mr-tour` (Block, im Vollbreiten-Panel über die ganze Breite unter dem Höhenprofil), `.mr-sun__fields`/`.mr-sun__field` für Datum, Startzeit und die vier Tempowerte, `.mr-tour__pace` (`<details>` mit `<summary>` für das Tempo), `.mr-kv` für die abgeleiteten Zeiten | Datum und Startzeit stehen immer sichtbar, das Tempo ist aufklappbar mit „Zurücksetzen“; darunter Start, höchster Punkt, Ende, Dauer und der Hinweis „Annahme, keine Prognose“; Eingaben und Knöpfe mindestens 44 px hoch, Felder umbrechen bis 320 px. Mit Startzeit blendet der Sonnenblock seine Zeitwahl aus (`hidden`) und nennt die Quelle der Uhrzeit | Routenmenü, Block „Sonne und Schatten“ | `--mr-text-muted`, `--mr-line`, `--mr-surface`, `--mr-link`, Abstände |
| Kartenmarkierung `path.mr-route-sunmark` | Hervorhebung eines Abschnitts auf der Karte über dem Knopf „Auf der Karte zeigen“ (RI15j); nicht anklickbar | Karte | `--mr-sunshade-*`, `--mr-surface` |
| Karte „Sonne und Schatten“ auf der Karte (CT-3b): `.mr-sunmap-note`, `.mr-sunshade-layer`, `.mr-sunshade-sw` | `.mr-sunmap-note` (Karte links oben, Klassen `mr-card mr-card--tight`) mit Datum und Uhrzeit (`.mr-sun__fields`, Eingabefelder mindestens 44 px), Zeitzone, Zustand (`role="status"`), Sonnenstand, Hinweistext (`.mr-sun__hint`, Wortlaut in [METHODEN.md](METHODEN.md)) und Modellhinweis; Layerkacheln `.mr-sunshade-layer` mit `image-rendering: pixelated` (Zellen von 20 m bleiben sichtbar), Legendenfelder `.mr-sunshade-sw` | Karte (Layer „Sonne und Schatten Schweiz“); `js/sun_layer.js`, `js/sun_legend.js` | `--mr-sunshade-sun` (sonnig, Alpha 110 von 255), `--mr-sunshade-shade` (Schatten), `--mr-sunshade-night` (Nacht), ohne Höhenwert gestrichelt ohne Füllung |
| `.mr-stack`, `.mr-cluster`, `.mr-gap-*` | Anordnung: Spalte bzw. umbrechende Zeile mit Abstand | überall | Abstands-Tokens |
| `.mr-mt-*`, `.mr-mb-0` | Abstand oben bzw. unten 0, nur Skalenwerte | ersetzt Inline-Styles | Abstands-Tokens |
| `.mr-text-muted`, `.mr-text-sm`, `.mr-tabular`, `.mr-visually-hidden` | Text-Hilfen | überall | Text-Tokens |

Regeln für die Verwendung:

- Neue Oberflächenteile verwenden Komponenten und Tokens, keine neuen Inline-Styles. Ausnahme: Werte, die aus Daten kommen (Farbfelder der Schutzgebiets-Legende und des Popup-Kopfs der Schutzgebiete, `js/protected_areas_legend.js`, `js/protected_areas_filter.js`, `js/protected_areas_popup.js`).
- Ältere Klassen bestehen nur noch als `kl-*` (Haken für Tests und Layout im Bedienfeld „Karten & Layer“), `.status` (Zählzeile der Liste) sowie die Legenden- und Farbfeldklassen `.pa-*` und `.av-*`; die Farbfelder selbst sind bewusst keine Komponenten.
- `.mr-badge` hat 12 px (Mindestgröße für Text in der Anwendung).
- Klassen, die von JavaScript neu gesetzt werden (`el.status.className` in `js/map.js`), bekommen keine Helferklassen, sondern eine CSS-Regel (siehe `#status`).

---

# Seitenleisten-Karten (seit D6)

Die Karten der Seitenleiste bestehen nur aus D3-Komponenten; eigene Regeln gibt es nur für Textgrößen im Wetterblock und die Listeneinträge.

| Bereich | Komponenten |
|---|---|
| Kartenrahmen | `.mr-card` + `.mr-stack` (einheitlicher Abstand statt einzelner Margins) |
| Titel | `h2.mr-label` („Wetter“, „Sperrungen und Hinweise“) |
| Wetterwerte (Gefühlt, Wind / Böen, Nullgradgrenze, Schneefallgrenze nur beim GeoSphere-Modell, Standorthöhe) | `.mr-kv.mr-kv--stacked` mit `.mr-kv__item` |
| Tageskacheln | `.mr-card.mr-card--tight` |
| Aktionen (Für Kartenmitte, Mein Standort) | `.mr-cluster`, abgesetzt durch `.mr-divider-top`; Hinweistext `.mr-text-muted .mr-text-sm` |
| Punktinfo-Popup (UX4a, UX4b) | `.mr-popup.mr-popup--point` mit `.mr-kv` (Breite, Länge, Höhe), Quellenhinweis als `mr-text-muted mr-text-sm`, Abschnitt „Wetter“ (`.mr-divider-top`, Mikro-Label, `aria-live="polite"`) mit Temperatur und `.mr-kv`, darunter, je durch `.mr-divider-top` abgesetzt, „Entfernung zu meinem Standort“ und „Entfernung messen ab diesem Punkt“ (Messlinie `.mr-measure-line` in `--mr-primary`, gestrichelt, nicht anklickbar), Knopf „Koordinaten kopieren“ und Statuszeile (`role="status"`); Zahlen tabellarisch, Fehlertext statt Leerstelle; Logik `js/point_info.js`, `js/point_info_logic.js` |
| Routenmenü (UX3a/b) | `section.mr-card.mr-routebar`: Kopf (`.mr-routebar__head`) mit Mikro-Label „Route“, `mr-cluster`-Knöpfen und Einklappknopf, darunter die Routenblöcke als Abschnitte (`.mr-routebar__details`, scrollt für sich, Trennlinie oben); ab 1200 px schwebend am unteren Kartenrand (`--mr-float-gap` Abstand, `--mr-shadow-md`, `--mr-radius-lg`) zwischen Spalte und Dock, darunter normale Karte der Seitenleiste; seit CT-2 mit geladener Route ab 1200 px als Vollbreiten-Panel (`mr-routebar--wide`, Höhenprofil, Befund-Zusammenfassung, Blöcke als Text; siehe „Eigene Route“); `js/route_bar.js` |
| Dock ausblenden (UX2c) | gleicher Reiter `button.mr-aside-toggle.mr-dock-toggle` am linken Rand des Docks, Pfeil › / ‹, eingeklappt am rechten Kartenrand; Klasse `mr-dock-collapsed` |
| Seitenleiste ausblenden (UX2b) | `button.mr-aside-toggle` (32×72 px, 44 px bei grobem Zeiger) am rechten Rand der Seitenleiste, mittig; Pfeil ‹ / › per `::before`; eingeklappt am linken Kartenrand; nur ab 1200 px; Fläche `--mr-surface`; Logik `js/side_toggle.js` |
| Einklappbare Kartenüberschrift (UX2) | `h2.mr-label.mr-collapse` mit `button.mr-collapse__btn` (ganze Überschrift ist der Knopf, `aria-expanded`, `aria-controls`); Pfeilmarke ▾ / ▸ per `::after`; Inhalt in einem Container mit `hidden`; Logik `js/collapse.js`; Touch-Ziel 44 px (`.mr-card button`) |
| Zählzeile (`#status`) | ruhige Meta-Zeile (gedämpft, ohne Kasten); Fehler (`.status.err`) bleiben als Kasten sichtbar |
| Listeneintrag | `li.mr-card.mr-stack` mit 5 px Typrand (Sperrung/Hinweis), `.mr-badge` im `.mr-cluster`, Hover `--mr-primary-soft`, aktiv mit Umriss |

Popups, „Karten & Layer“, Legenden und Lawinenlage haben eigene Abschnitte.

**Punktinfo: Vorrang (UX4a).** Ein Klick auf die Karte öffnet das Punktinfo-Popup nur auf freier Kartenfläche. Trifft der Klick ein Element mit `leaflet-interactive` (Sperrung, Hinweis, Schutzgebiet, Lawinenregion, Route), öffnet nur dessen eigenes Popup; ein Klick in ein Popup oder auf ein Steuerelement (`leaflet-popup`, `leaflet-control`) öffnet ebenfalls keines (`opensPointInfo` in `js/point_info_logic.js`). Die Höhe wird nachgeladen; ein spät eintreffendes Höhenergebnis überschreibt nie das Popup eines neueren Klicks.

**Planer im Vollbreiten-Panel (UX11).** Ab 1200 px ist das Routenmenü auch während der Planung das Vollbreiten-Panel am unteren Kartenrand (höchstens 40 % der Höhe, scrollt); die Bedienelemente des Planers stehen in Spalten (`column-width: 320px`), Überschrift, Hinweis und Datenschutztext über die ganze Breite. Darunter bleibt der Planer in der Seitenleiste bzw. im Sheet. Die Größe des Panels wählt die Gruppe `#route-size` (`.mr-routebar__size`, drei Knöpfe mit `aria-pressed`, aktiver Knopf `primary`): „Minimieren“ (nur Kopfzeile), „Halbe Höhe“ (Voreinstellung) und „Vollbild“ (`.mr-routebar--full`, ganzer Kartenbereich, die Karte ist verdeckt). Die Gruppe gilt auch für eine geladene Route und ersetzt dort den Einzelknopf `#route-details-toggle`; ein neu geladene Route oder der Planungsbeginn stellt aus „Minimieren“ auf „Halbe Höhe“ zurück.

**Routenmenü unter 1200 px (UX3a).** Ab 1200 px schwebt das Routenmenü am unteren Kartenrand. Darunter (klassisches und mobiles Layout) bleibt es eine Karte in der Seitenleiste bzw. im Bottom Sheet: Am unteren Rand liegt mobil das Sheet, ein zweites Menü darüber würde Sheet, Legendenkarte und Quellenangabe überdecken.

**Gespeicherter Zustand (UX2).** Der eingeklappte Zustand der Wetterkarte wird nicht gespeichert; sie startet immer ausgeklappt. Gespeichert werden nur das Ausblenden von Seitenleiste und Dock, je Browser in `localStorage` unter `mr-aside-collapsed` bzw. `mr-dock-collapsed` (Wert `1` oder `0`, `js/side_toggle.js`); ohne Speicher wird nichts gemerkt.

# Schutzgebiets-Popup (seit D8a)

Nur Popups der Schutzgebiete. Das Popup trägt `className: "mr-popup"` und folgt wie alle Popups dem Hell-/Dunkelmodus.

| Bereich | Komponenten |
|---|---|
| Rahmen | `.mr-popup` (Fläche `--mr-surface`, Radius `md`, Schatten `--mr-shadow-md`), Inhalt `.pa-pop` + `.mr-stack`; gemeinsames CSS-Maximum 26 rem, die Leaflet-Option `maxWidth` begrenzt die jeweilige Popup-Variante |
| Kopf | Farbfeld der Kategorie (`.pa-sw`, wie in der Legende), Name als `h3`, Schutzgebietstyp als `.mr-label` |
| Beschreibung | gedämpfter Text (`--mr-text-sm`) |
| Abschnitte | `h4.mr-label` („Wildlife“, „Pflanzen und Lebensräume“, „Regeln“), getrennt durch eine Linie |
| Wildlife | `.mr-cluster` aus Schildern mit Symbol und Name; „und n weitere“ gestrichelt |
| Regeln | Zeile mit Themensymbol, `.mr-badge` (Verbot = `--closure`, Eingeschränkt = `--notice`, Erlaubt = `--success`, sonstige ohne Schild), Regeltext, Zeitraum in eigener Zeile; farbiger Rand wie bisher |

Der Styleguide-Wunsch „Kopfbereich in Deep Alpine Blue“ wird bewusst nicht umgesetzt (Informationen strukturieren, nicht dekorieren). Der gemeinsame Rahmen (`mr-popup`, `.pa-pop-head`) ist die Vorlage für alle Popups.

# Sperrungen- und Hinweise-Popup (seit D8c)

Gleiches Gerüst wie die Popups der Schutzgebiete und der Lawinenlage, keine dritte Variante. Alle Popups von Mountain Radar tragen `mr-popup` und folgen Hell und Dunkel. Ein eigenes Wetter-Pin-Popup gibt es nicht (der Pin ist nicht anklickbar); das Wetter eines angeklickten Punkts steht seit UX4b im Punktinfo-Popup, die Wetterkarte der Seitenleiste zeigt Startwert, Kartenmitte, Standort und den Viertagesausblick.

| Bereich | Komponenten |
|---|---|
| Rahmen | `className: "mr-popup"`, Inhalt `.pa-pop.mr-stack` |
| Kopf | `.pa-pop-head`: Statuspunkt (`.dot`, gleiche Farbe wie der Pin auf der Karte: Sperrung `--closure`, Hinweis `--notice`, geplant `--upcoming`) und Titel (`h3`) |
| Art und Status | `.mr-badge` im `.mr-cluster`: **Sperrung** (`--closure`) oder **Hinweis** (`--notice`), dazu **Aktuell** (`--success`) oder **Geplant** (`--upcoming`) |
| Beschreibung | Fließtext |
| Angaben | `.mr-kv` (Zeitraum, Betrifft, Quelle) nur für vorhandene Felder |

**Farben und Status:** Das Schild trägt die Art, nicht den Status; ein geplanter Eintrag zeigt zusätzlich „Geplant“. Die Liste in der Seitenleiste nutzt dieselben Schilder. Die Zeile „Zeitraum“ hat eine Beschriftung.

Seit UX1 können Sperrungs- und Hinweis-Popups bis 420 px breit werden, damit Zeiträume lesbar bleiben. Das gemeinsame CSS-Limit beträgt 26 rem; die bestehende Mobilregel `calc(100vw - 58px)` begrenzt die Breite auf kleinen Bildschirmen. Schutzgebiets-Popups bleiben bei Leaflets Standard-Maximum von 300 px, Lawinen-Popups bei ihrem expliziten Maximum von 340 px.

# Lawinenlage-Popup (seit D8b)

Gleiches Gerüst wie das Schutzgebiets-Popup, keine zweite Variante. Beide Popups tragen `mr-popup` (Fläche, Radius, Schatten, folgt Hell/Dunkel) und `pa-pop` + `mr-stack`. Dieselbe Komponente rendert jede Lawinenquelle (`js/avalanche_popup.js`): Piktogramme (Gefahrenstufen, Lawinenprobleme, Höhenbereich, Exposition) und alle Berichtszustände (gültig, „abgelaufen, neuer folgt“, abgelaufen, kein Bericht).

| Bereich | Komponenten |
|---|---|
| Rahmen | `className: "av-popup mr-popup"` (Marker und Fläche), Inhalt `.av-pop.pa-pop.mr-stack` |
| Kopf | `.pa-pop-head`: Gefahrenstufen-Chip (`.av-chip` mit `.av-lv*`) als Symbol, Region (`h3`), Stufenname als Typzeile; darunter Kennung und Quelle gedämpft |
| Abschnitte | `h4.mr-label` mit Trennlinie (Gültigkeit, Zusammenfassung, Gefahrenstufe nach Höhe, Lawinenprobleme, Lagetexte, Tendenz, Gefahrenmuster) |
| Lawinenproblem | `.mr-card--tight` mit Kopfzeile (Piktogramm, Name) und `.mr-kv` für Höhenbereich, Exposition, Stabilität, Gefahrenstellen, Größe |
| Hinweisbox (kein Bericht, abgelaufen) | `.mr-card--tight` mit Rand `--mr-notice` (nur im Popup; die Legende behält ihre Box) |
| Fußzeile | `.mr-text-muted .mr-text-sm`, Links `--mr-link` |

**Farben:** Die Gefahrenstufenfarben (`.av-lv1` bis `.av-lv5`, Skala der Europäischen Gefahrenskala) und die Chips sind unverändert und haben Vorrang vor Tokens. Die blauen Flächen in Rose und Höhenbereich sind Teil der Piktogramme und bleiben ebenfalls.

# Layer-Panel (seit D7)

Schnittstelle des Bedienfelds „Karten & Layer“ (`js/layer_panel.js`): `addOverlay`, `addBaseLayer`, `addFilter`, `addLegend`; Basiskarten und Layer trägt `js/layers.js` ein (Name und zweite Zeile mit Inhalt und Quelle, siehe „Benennung“).

| Bereich | Komponenten |
|---|---|
| Abschnittstitel (einklappbar) | `button.kl-toggle.mr-label` |
| Layer | je Layer `.mr-card.mr-card--tight` mit `.mr-switch` (Text: `.kl-name` und darunter `.kl-detail` mit Inhalt · Quelle) (echte Checkbox, `role="switch"`) und `.mr-badge` („Aktiv“ grün / „Aus“ neutral); eingeschaltet: Rahmen `--mr-link`, Fläche `--mr-primary-soft` |
| Status | `.mr-label` „Aktive Layer · N von M“, gezählt aus `map.hasLayer`; keine neue Datenlogik |
| Basiskarte (steht vor den Layern) | `.mr-segment` (`role="radiogroup"`, `aria-label="Basiskarte"`, Radios unverändert), Optionen gleich breit; je Option Name (`.kl-name`, fett) und Quelle (`.kl-detail`, klein, gedämpft, im gewählten Feld in der Farbe des Namens) untereinander |
| Filter | Schalter je Eintrag mit Farbfeld, Name, Anzahl (`.kl-count`); „Alle“/„Keine“ als ruhige Textknöpfe (`.kl-link`); Status „N von M sichtbar“ gedämpft |
| Hinweis „Ebene ausgeblendet“ | `.mr-card--tight` mit `.mr-text-muted` |
| Legenden | ausführliche Fassung als einklappbare Abschnitte, Inhalt und Logik unverändert; kompakte Fassung als Legendenkarte (siehe unten) |

Touch-Ziele: Kopf, Abschnittstitel, Schalter und Segmente mindestens 44 px bei `pointer: coarse` und im mobilen Layout (bis 820 px) immer; die Filterschalter (`.kl-filter .mr-switch`) sind ebenfalls 44 px hoch. Mobile Darstellung des Bedienfelds (Knopf oben rechts, aufgeklappt als Sheet über der Karte): siehe Abschnitt „Mobiles Layout und Bottom Sheet“.

## Symbole (UX9)

Popup-Symbole (Tierarten, Regeln der Schutzgebiete) sind Liniensymbole aus `js/icon_set.js` (Lucide, Tabler; Lizenzen in DATENQUELLEN), kein Emoji. Regel: 24-px-Raster, Linie 1,75 (`.mr-ico`), Farbe über `currentColor`. Tiersymbole `--mr-text-muted`, Regelsymbole nach Art `--mr-closure`, `--mr-notice`, `--mr-success`. Symbole sind Zierde (`aria-hidden`), die Aussage steht im Text. Neue Symbole: Name in `scripts/build_icons.py` eintragen, Skript ausführen, Zuordnung in `js/popup_icons.js` ergänzen; der Test prüft, dass jedes zugeordnete Symbol existiert.

## Legendenkarte (seit D9)

Kompakte Legende als eigenes Kartenelement unten rechts (`.mr-card.mr-card--raised.kl-card`, Leaflet-Control `bottomright`). Sie zeigt nur die Legenden **eingeblendeter** Ebenen (Abschnitt je Ebene mit `.mr-label`-Titel und denselben Zeilen `.pa-list` wie die ausführliche Legende) und ist ganz verborgen, wenn keine Ebene Inhalt hat. Der Kopf „Legende“ ist ein Knopf mit `aria-expanded`/`aria-controls`; die Karte ist unter 1200 px zunächst eingeklappt, weil sie dort aufgeklappt Abschnitte des Bedienfelds überdecken würde; ab 1200 px steht sie im Dock unter dem Bedienfeld und ist zunächst offen (siehe „Layout mit schwebenden Karten“, D10). Schnittstelle: `addLegend(...)` liefert zusätzlich `setCompact(html | Node)`; die Legenden-Module füllen sie aus denselben Daten wie die ausführliche Fassung. Lawinenlage: nur die Gefahrenstufen, und nur wenn ein aktueller Bericht vorliegt. Im Bedienfeld bleibt die ausführliche Variante mit Quellen, Hinweisen und Höhenwahl.

# Gedämpfte Kartenoptik (seit D12)

Die Grundkarte tritt zurück, damit Schutzgebiete, Lawinenlage und Sperrungen die Aufmerksamkeit bekommen. Umsetzung nur per CSS-Filter auf den Kacheln der Grundkarte: keine Änderung an Layerdaten, Layerfarben oder Lawinenfarben.

| Baustein | Beschreibung |
|---|---|
| Hook | `className` jeder Basiskarte in `js/map.js`: `mr-basemap mr-basemap--<name>` mit `osm` (Straßenkarte), `topo` (Topokarte), `freemap` (Outdoorkarte), `at` (Karte Österreich), `ortho` (Luftbild Österreich); Leaflet setzt die Klassen am Container der Kachelebene |
| Filter | Tokens `--mr-map-filter-osm`, `--mr-map-filter-topo` und `--mr-map-filter-freemap` in `style.css`, einzeln für Hell und Dunkel; angewendet in `.mr-basemap--osm`, `.mr-basemap--topo` und `.mr-basemap--freemap`. Karte Österreich und Luftbild Österreich (`--at`, `--ortho`) haben kein Filtertoken und bleiben ungedämpft |
| Hell | OSM `saturate(.55) brightness(1.02)`, Topo `saturate(.5) brightness(1.03)`, Freemap `saturate(.6) brightness(1.03)` |
| Dunkel | OSM `saturate(.55) brightness(.82) contrast(1.05)`, Topo `saturate(.5) brightness(.82) contrast(1.05)`, Freemap `saturate(.6) brightness(.82) contrast(1.05)` |

Die Schummerungs-Layer (Schummerung Österreich, Schummerung Oberfläche) sind keine Basiskarten: Sie tragen `mr-relief` und wirken per `mix-blend-mode: multiply` als Abdunklung der Basiskarte darunter.

Regeln:

- **Warum Sättigung:** Sie nimmt der Karte die Buntheit (OSM-Grünflächen, Topo-Höhenfarben und Schummerung), ohne Helligkeitsunterschiede zu verändern. Labels, Straßen und Höhenlinien unterscheiden sich vor allem durch Helligkeit und bleiben dadurch lesbar. Topo ist von Haus aus deutlich bunter und wird stärker gedämpft.
- **Kein Kontrastfilter im Hellmodus, kein Weichzeichner:** Der Kontrast der Beschriftung bleibt erhalten. Im Dunkelmodus gilt `contrast(1.05)`.
- **Nur die Grundkarte:** Der Filter liegt auf den Kachelebenen, nicht auf dem Kartencontainer oder der Tile-Pane. Overlays, Pins, Popups und Bedienelemente haben eigene Panes und werden nicht verändert.
- **Neue Grundkarte:** erhält dieselbe Klassenform (`mr-basemap mr-basemap--<name>`) und ein Filtertoken für Hell und Dunkel; ohne Filtertoken bleibt sie ungedämpft.
- **Leistung:** Ein Filter je Kachelebene (eine Compositing-Ebene). Gemessen in Headless-Chrome mit Software-Rendering beim Verschieben der Karte: im Mittel +1 bis 2 ms je Frame (rund 17 auf 19 ms), keine Ruckler. Rückbau: Tokens auf `none` setzen.

Nicht umgesetzt: Dämpfung der Overlays selbst (Layerfarben bleiben), einstellbare Stärke.

# Layout mit schwebenden Karten (seit D10)

Ab 1200 px Breite und mit `<body class="mr-floating">` ist die Karte die ganze Fläche zwischen Statusleiste und Fußzeile (`#map` absolut in `main`), alle weiteren Bedienelemente schweben darüber. Darunter gilt das klassische Layout (821 bis 1199 px: Karte neben 400-px-Seitenleiste); bis 820 px gilt das mobile Layout (siehe „Mobiles Layout und Bottom Sheet“, D11). Zurückrollen: Klasse aus `app.html` entfernen.

| Bereich | Umsetzung |
|---|---|
| Linke Spalte | `main > aside`, 360 px, Abstand `--mr-space-lg` zum Rand und zwischen den Karten; Rahmen ohne Fläche und ohne Mausereignisse (`pointer-events: none`), nur die Karten fangen sie, die Karte dazwischen bleibt bedienbar. Karten: `.mr-card` mit `--mr-radius-lg` und `--mr-shadow-md`. Wetter hat feste Höhe, „Sperrungen und Hinweise“ ist so hoch wie nötig, die Liste scrollt in der Karte. |
| Dock rechts | `.kl-dock` (ein Leaflet-Control `topright`, 320 px): Bedienfeld `.kl-panel` und Legendenkarte `.kl-card` untereinander. |
| Zoom | rechts neben der linken Spalte. |
| Quellenangabe | Leaflet-Attribution bleibt unten rechts; das Dock endet darüber. |
| Fußzeile | unter der Karte, eine Zeile: Knopf „Quellen und Lizenzen“ (`details.mr-sources`, Touch-Ziel 44 px) und der Hinweis „Die Angaben ersetzen keine Tourenplanung …“ (UX11). Geöffnet liegen die Quellenangaben als Fläche über der Fußzeile (`.mr-sources__body`, höchstens 50 % der Höhe, scrollt), die Karte verschiebt sich nicht. Mobil steht der Block im Sheet im Fluss. |

**Strategie Bedienfeld und Legende:** Beide sind gekoppelt (ein Dock) und gleich gestaltet: gleiche Breite, Fläche (`--mr-surface`, Rahmen, `--mr-radius-lg`, `--mr-shadow-md`) und gleiche Kopfzeile (`--mr-primary`, Mikro-Label-Schrift, Pfeil). Das Bedienfeld gibt bei Platzmangel nach (scrollt), die Legende bleibt sichtbar; so können sie sich nicht überlagern, ohne die Höhen fest zu verdrahten. Die Legendenkarte ist im Dock zunächst offen und weiter einklappbar. Schnittstelle (`addLegend`, `setCompact`, …) und Verhalten bleiben gleich; `js/layer_panel.js` verschiebt das Legendenelement beim Wechsel über 1200 px zwischen Dock und eigenem Kartenelement unten rechts.

Regeln:

- **Flächen deckend**, kein `backdrop-filter`, keine Transparenz: Text ist auf jeder Kartenfarbe lesbar (AA), Hell und Dunkel nur über Tokens.
- **Popups und Autopan:** `js/layout.js` setzt `autoPanPaddingTopLeft`/`BottomRight` für alle Popups auf die Breite der verdeckten Streifen (über `L.Popup.mergeOptions`, gilt auch für gebundene Popups). Der Sprung zu einem Listeneintrag hält denselben Abstand. Neue Popups brauchen dafür nichts.
- **Kartengröße:** Leaflet folgt der Fenstergröße; zusätzlich ruft ein `ResizeObserver` `invalidateSize({ pan: false })`, wenn sich der Container ohne Fensterereignis ändert.
- **Position von Leaflet:** `#map` hat im Stylesheet ausdrücklich `position: relative`, sonst setzt Leaflet es inline und überschreibt die Positionierung im neuen Layout.
- **Maßstab (UX8):** Der Leaflet-Maßstabsregler (metrisch, höchstens 100 px breit) steht oben links unter den Zoomknöpfen (`scaleControl` in `js/map.js`). Fläche und Text kommen aus den Tokens `--mr-surface`, `--mr-text`, `--mr-text-muted`, deshalb gilt Hell und Dunkel ohne eigene Regel. Dieser Platz ist frei von Dock, Legendenkarte, Routenmenü und Bottom Sheet; im Zustand „full“ des Sheets wird die ganze obere linke Ecke ausgeblendet. Keine imperialen Einheiten. Der Maßstab ist kein Messwerkzeug; Entfernungen misst das Punktinfo-Popup (WEB-T4, WEB-T5).
- **Neue schwebende Elemente** gehören in die linke Spalte oder in das Dock, nie als eigenes Kartenelement an den Rand (Überlagerung).
- Test: `scripts/test_layout.html` (in `scripts/run_js_tests.py`) prüft Anordnung, Überlagerung, Zoom und Autopan bei 1440, 1000 und 390 px. Der Wechsel über 1200 px bei laufender Seite wird im Headless-Browser nicht ausgewertet und ist von Hand zu prüfen.

# Mobiles Layout und Bottom Sheet (seit D11)

Bis 820 px Breite (Smartphones und Tablets hochkant; gleiche Grenze in `style.css` und `MOBILE_QUERY` in `js/layout.js`) wirkt Mountain Radar wie eine Karten-App: Die Karte füllt den Raum unter Header und Statusleiste, es gibt keinen Seitenscroll. Desktop (ab 821 px) ist unverändert. Rückbau: `git revert` des D11-Commits (kein Schalter wie bei D10, weil der alte Mobilzustand mit gestapelter Seitenleiste ersetzt wurde).

| Bereich | Umsetzung |
|---|---|
| Seite | `body` 100 dvh, `html, body, main` mit `overflow: clip` (Rückfall `hidden`): Die Seite scrollt nie, auch nicht programmatisch (`scrollIntoView`). `#map` absolut in `main`. |
| Header | kompakt (Emblem 36 px); Navigation darunter in einer Zeile, 44 px hoch, scrollt waagerecht (siehe „Header“). |
| Suche | erste Karte der Seitenleiste bzw. des Bottom Sheets, einklappbar. |
| Seitenleiste | `main > aside` ist das **Bottom Sheet** (`js/sheet.js`): Wetter und Sperrungen unverändert darin, Fußzeile (Quellenangaben) am Ende des Sheets. |
| Bedienfeld „Karten & Layer“ | Knopf oben rechts (`.kl-head`, 44 px); aufgeklappt ein **Sheet über der Karte** (`.kl-dock.is-open`), unten, volle Breite, höchstens 85 % hoch, Abdunklung `--mr-scrim` dahinter, Kopf mit „✕“. Schließen: Kopf, Tippen auf die Abdunklung, Esc. Der Inhalt (Layer, Kartenstil, Filter, Legenden) ist unverändert und scrollt im Sheet. |
| Legendenkarte | bleibt Kartenelement unten rechts, zunächst zu; steht über dem Bottom Sheet, höchstens 30 vh hoch. |
| Zoom | 44-px-Knöpfe oben links; im Zustand „full“ ausgeblendet (die Karte ist dann verdeckt). |
| Popups | `.mr-popup`: höchstens Kartenbreite minus Rand, Höhe auf den freien Kartenbereich begrenzt (`--mr-popup-max-h`), Inhalt scrollt im Popup, Schließen-Knopf 44 px. |

**Bottom Sheet:** Drei Zustände (`main[data-sheet]`, Höhe in `--mr-sheet-h`):

| Zustand | Höhe | Zweck |
|---|---|---|
| `peek` | nur Griff und Titel „Wetter und Sperrungen“ (56 px; höher, solange ein Warnhinweis `#warn` sichtbar ist, der bleibt immer lesbar) | Start; die Karte bleibt das dominierende Element |
| `half` | halbe Kartenhöhe (mind. Peek + 88 px) | Wetter und Anfang der Liste |
| `full` | Kartenhöhe minus 56 px (oben bleibt ein Kartenstreifen für den Layer-Knopf) | Liste lesen |

Bedienung: Wischen am Griff (rastet am nächsten Zustand ein, bei schneller Geste in Richtung der Geste), Tippen auf den Griff (`peek` ↔ `half`), Pfeiltasten am Griff, Esc. Der Griff ist ein `button` mit `aria-expanded`/`aria-controls`; im Zustand `peek` sind die Karten und die Fußzeile `inert` (nicht fokussierbar, nicht vorlesbar). Der Inhalt scrollt im Sheet, der Griff bleibt oben (`position: sticky`). Berechnung der Höhen und Zustände: `js/sheet_logic.js` (rein, getestet).

**Entscheidungen:**

- **Die Seitenleiste ist das Sheet, kein zweites Panel:** Es wird nichts dupliziert oder neu gebaut; `aside` bekommt nur eine andere Rolle. Keine neue Funktion, keine neuen Daten, kein neuer Inhalt.
- **Höhe statt `transform`:** Das Sheet ändert seine Höhe (Übergang 0,25 s, bei `prefers-reduced-motion` keiner). So scrollt der Inhalt in jedem Zustand und nichts liegt unerreichbar unter dem Bildschirmrand.
- **Ziehen nur am Griff:** Der Inhalt scrollt normal; eine Wischgeste im Inhalt bewegt das Sheet nicht (kein Konflikt zwischen Scrollen und Ziehen).
- **Die Karte hat Vorrang:** Ein Klick auf einen Eintrag der Liste lässt das Sheet auf `peek` zurückgehen, bevor die Karte dorthin zoomt und das Popup öffnet. Die Ränder für Zoom und Autopan stammen aus der Zielhöhe des Sheets (nicht aus der Höhe mitten im Übergang).
- **Popups:** `js/layout.js` hält die Ränder für Autopan (oben 106 px für Zoom und Knopf, unten Sheet plus Legendenkarte und Quellenangabe) und die Höhe des Popup-Inhalts aktuell, auch wenn sich die Quellenangabe ändert (z. B. bei eingeblendeter Lawinenlage).
- **Fußzeile im Sheet:** Die Quellenangaben sind lang (bis zu 10 Zeilen) und würden unter der Karte Platz wegnehmen. Mobil stehen sie am Ende des Sheets, die Kartenquelle (OSM/Leaflet) bleibt als Leaflet-Attribution über dem Sheet. Beim Wechsel über 820 px zieht die Fußzeile zurück unter die Karte.
- **Bedienfeld verschiebt sich:** Mobil sitzt `.kl-dock` in `main` (nicht im Leaflet-Kartenelement), damit die Abdunklung das Bottom Sheet überdeckt (Stapelreihenfolge); beim Wechsel zurück zieht es wieder ins Kartenelement.
- **Touch-Ziele 44 px immer** (nicht nur bei `pointer: coarse`): Schalter, Segmente, Abschnittstitel, Filter-Schalter, „Alle“/„Keine“, Schaltflächen im Sheet, Griff, Layer-Knopf, Legendenkopf, Zoom, Schließen-Knopf der Popups, Statusleiste. **Ausnahme:** Links im Fließtext (Quellenangaben, Links in Popups, Leaflet-Attribution) sind Inline-Links (WCAG 2.5.8, Ausnahme „im Satz“).

**Bewusst unverändert:** Inhalte, Reihenfolge und Texte von Wetter, Sperrungen, Suche, Layern, Filtern, Legenden und Popups; Datenmodelle, APIs, Layer-, Such-, Wetter-, Schutzgebiets- und Lawinenlogik; Desktop (ab 821 px; Geometrie und berechnete Stile gegen `main` verglichen); der Kartenstil (D12) und die Suche (D13). Nicht gelöst: Smartphones quer mit mehr als 820 px Breite nutzen das klassische Layout wie zuvor. Sehr niedrige mobile Fenster (z. B. 667 × 375 quer) sind nutzbar, aber eng: Popups scrollen dort stark und die Legendenkarte kann sie teilweise überdecken. Sicherheitsabstände (Notch, Home-Indikator) sind nicht umgesetzt (`viewport-fit=cover` fehlt bewusst).

Test: `scripts/test_layout.html` (Anordnung, Überlauf, Zustände inkl. Wischgeste, Layer-Sheet, Touch-Ziele, Popup-Lage bei 390 und 320 px, Grenze 820/821 px) und `scripts/test_sheet_logic.html` (Berechnung), beide in `scripts/run_js_tests.py`.

---

# Header (seit D4, durchgehend seit UX14)

Der Header ist auf **Startseite und Anwendung derselbe** (UX14, 07.12.2026): gleiche Marke, gleiche Navigation, gleiche Höhe und Optik, damit man von jeder Seite jederzeit in jeden Menüpunkt springen kann. Er ist eine ruhige, weiße App-Shell (Fläche `--mr-surface`, unten 1 px `--mr-line`; im Dunkelmodus dunkle Fläche). Er besteht aus:

- **Emblem** (`docs/design/mountain-radar-emblem.svg`, Ausschnitt aus dem Hauptlogo ohne Schrift, 44 px, mobil 36 px). Dekorativ (`alt=""`), der Name steht im `h1`.
- **Wortmarke** „Mountain Radar“ als `h1`, gesperrte Großbuchstaben, Inter 600, Farbe `--mr-link` (Deep Alpine Blue, im Dunkelmodus hell).
- **Claim** „ALPINE RISK INTELLIGENCE“, 12 px, gesperrt, Farbe `--mr-success` (Mountain Green, im Dunkelmodus heller).
- **Navigation** (`nav.mr-nav`, rechts; Regeln siehe „Navigation“ unten): Karte, Tour planen, Wetter, Mehr (Aufklappmenü mit Alpine Risk Intelligence, Datenquellen, Über Mountain Radar; UX15). Der Slogan „Know before you go.“ steht nur noch im Hero der Startseite.
- **Wetter-Panel** (nur in der Anwendung, `#wx-panel`, Kind des Headers): klappt unter dem Header auf, siehe „Wetter-Panel“.

Klassen: `.mr-header` (`position: relative`, `z-index` 1500), `.mr-brand` (`__emblem`, `__text`, `__name`, `__claim`), `.mr-nav` (`__list`, `__link`, `__more`, `__menu`, `__sublink`). Der Text ist HTML (nicht im Bild), damit er skaliert, übersetzbar ist und die Inter-Schrift verwendet.

Regeln:

- **Ein Header für alle Seiten:** Marke, Claim und Navigation stehen auf der Startseite (`index.html`) und in der Anwendung (`app.html`) in derselben Reihenfolge mit denselben Beschriftungen; die Marke ist überall der Link zur Startseite (`a.mr-brand`, Ziel `./`). Neue Menüpunkte kommen in beiden Dateien gleichzeitig hinzu (Test `scripts/test_landing.html`, „UX14“). Nichts darf Funktionen vortäuschen (keine toten Links, keine Knöpfe ohne Funktion, keine Platzhalter).
- Unterschied nur in der Technik: Die Startseite braucht kein JavaScript. „Wetter“ ist dort ein Link nach `app.html#wetter` (öffnet das Panel beim Laden), in der Anwendung der Knopf des Panels; „Tour planen“ ist dort ein Link nach `app.html#planen` (startet die Planung beim Laden), in der Anwendung ein Knopf (`#menu-plan`); „Mehr“ ist auf beiden Seiten ein `<details>` mit `<summary class="mr-nav__link">` und einer Liste `.mr-nav__menu` aus `.mr-nav__sublink` (rechtsbündig unter dem Eintrag, Touch-Ziele 44 px, Fläche `--mr-surface`, Rahmen `--mr-line`, Schatten `--mr-shadow-md`); die Anwendung ergänzt Schließen bei Klick außerhalb und mit Esc (`js/nav_menu.js`); schmal bleiben die vier Einträge in einer Zeile ohne Scrollen (Abstände ab 360 px enger); die Ziele der Anker lauten auf der Startseite `#…`, in der Anwendung `index.html#…`.
- Die globale Suche (seit D13) steht weder im Header noch auf der Startseite, sondern erst in der Anwendung als einklappbare Karte „Suche“ oben in der Seitenleiste (siehe „Globale Suche“); sie braucht JavaScript, und der Header soll überall gleich bleiben.
- Der Header zeigt keine Daten (Uhrzeit, Status); der Datenstatus ist unsichtbar (siehe „Datenstatus (seit D5)“).
- Das Hauptlogo (`mountain-radar-main-hauptlogo.svg`) bleibt für Material außerhalb der App (README, Social Preview). In der App wird nur das Emblem verwendet, weil die Wortmarke im Hauptlogo als SVG-Text mit Fallback-Schriften gesetzt ist.

---

# Globale Suche (seit D13)

Die globale Suche (`#gs`) ist das einzige Suchfeld für Fachdaten der Anwendung (die Ortssuche im Wetter-Panel des Header-Menüs sucht nur Orte für das Wetter): ein Suchfeld in einer einklappbaren Karte der Seitenleiste mit gruppierter Trefferliste. Sie arbeitet **nur mit bereits geladenen Daten**: kein Netzwerkzugriff, keine Ortssuche, keine Gipfel- oder Adresssuche, kein Geocoding, kein Nominatim.

**Platz (Entscheidung, seit UX14):** erste Karte der Seitenleiste (`#gs-card`, `.mr-card`, Überschrift „Suche“ als `.mr-collapse__btn` wie früher die Wetterkarte, `aria-expanded`, `aria-controls="gs-body"`, beim Start offen; Einklappen schließt auch die Trefferliste), also links über der Karte, mobil im Bottom Sheet. Das Suchfeld ist 44 px hoch, die Trefferliste liegt im Fluss der Karte (`.mr-search--inline`, nicht schwebend, höchstens 50 % der Fensterhöhe). Früher stand sie im Header (D13), kurz in einer Suchzeile unter dem Header (UX14, verworfen). Begründung: Die Karte ist in jedem Layout sichtbar (schwebende Karten ab 1200 px, klassisches Layout, Bottom Sheet), konkurriert mit keiner Karte und keinem Bedienelement der Karte und verdeckt keine Kartenfläche. Verworfen: Seitenleiste (mobil im Zustand „peek“ verdeckt), Kartenelement oben links (Zoom und schwebende Karten, mobil Zoom und Layer-Knopf). Das frühere Textfeld der Liste „Sperrungen und Hinweise“ in der Seitenleiste ist seit UX2 entfernt; die Liste zeigt immer die Einträge im Kartenausschnitt.

**Durchsucht wird:** Schutzgebiete (Name und Kategorie; Flächen gleichen Namens und gleicher Kategorie sind ein Treffer), Sperrungen (Name und Beschreibung, Typ `CLOSURE`) und Hinweise (Name und Beschreibung, Typ `NOTICE`). Abgelaufene Einträge sind wie in der Liste ausgenommen, geplante (noch nicht gültige) Einträge erscheinen mit „Geplant“. Die Schalter im Filter („Sperrungen“, „Hinweise“, „Geplant“) beeinflussen die Suche nicht. **Nicht durchsucht:** Lawinenlage (Warnregionen, keine Orte), Wetter, Regeln und Wildlife der Schutzgebiete, Orte, Gipfel, Routen, Adressen.

**Vergleich:** ohne Groß-/Kleinschreibung und Akzente („otztal“ findet „Ötztal“, „weisseck“ findet „Weißeck“); alle Wörter müssen vorkommen; ab 2 Zeichen. Reihenfolge je Gruppe: Name beginnt mit der Eingabe, Name enthält sie, alle Wörter im Namen, Wörter in Name und Zusatztext; dann kürzerer Name, dann alphabetisch.

**Trefferliste:** Gruppen „Schutzgebiete“, „Sperrungen“, „Hinweise“ (Mikro-Titel `.mr-label` mit Gesamtzahl), je Gruppe höchstens 5 Treffer und die Zeile „und n weitere, Suchbegriff genauer eingeben“. Treffer: Name (Inter 600) und eine Zeile Meta (Kategorie bzw. Zeitraum, gedämpft). Leere Gruppen entfallen. Leere Eingabe: Hinweistext mit Mindestlänge. Ohne Treffer: „Keine Treffer für …“. Daten noch nicht geladen: „Noch nicht geladen: …“. Fläche `--mr-surface`, Rand `--mr-line`, Schatten `--mr-shadow-md`, über Karte, Dock und Sheet (`z-index: 2000`), höchstens 70 vh (mobil 60 vh), scrollt für sich.

**Klick auf Treffer:** vorhandenes Verhalten. Sperrung oder Hinweis: derselbe Sprung wie ein Klick in der Liste (`focusRecord`: Ausschnitt, Popup, Wetter für den Ort; ist der Eintrag durch einen Filter ausgeblendet, öffnet ein eigenes Popup mit demselben Inhalt). Schutzgebiet: Ausschnitt auf die Flächen, Popup mit demselben Inhalt wie ein Klick auf die Fläche (auch wenn Kategorie oder Ebene ausgeblendet sind; die Ebenen werden nicht verändert). Der Ausschnitt hält Abstand zu schwebenden Karten und Bottom Sheet (`fitPadded` in `js/layout.js`, mobil gibt `revealMap()` zuvor die Karte frei).

**Bedienung:** Combobox mit Listbox (`role="combobox"`, `aria-expanded`, `aria-controls`, `aria-activedescendant`, Gruppen als `role="group"`). Fokus oder Tippen öffnet die Liste; Pfeil ab/auf wählt (mit Umlauf), Enter öffnet den gewählten Treffer (ohne Auswahl den ersten), Esc schließt die Liste und lässt den Text stehen (zweites Esc leert das Feld, nativ). Klick oder Tipp auf einen Treffer öffnet ihn; danach verliert das Feld den Fokus (mobil verschwindet die Tastatur). Der Fokus bleibt beim Klick in die Liste im Feld. Mobil mindestens 44 px für Feld und Treffer. **Kein ⌘K, keine Command Palette, kein globaler Tastaturkürzel** (ein Hinweis darauf erst mit echtem Shortcut).

Klassen: `.mr-search` (`__input`, `__panel`, `__note`, `__list`, `__group`, `__head`, `__items`, `__option`, `__title`, `__meta`, `__more`). Module: `js/search.js` (Oberfläche, ohne Fachdaten), `js/search_logic.js` (reine Logik, `scripts/test_search_logic.html`); die Datenquellen liefern `closures.js` und `protected_areas.js`.

**Nicht umgesetzt:** Orts-, Gipfel- und Adresssuche. Sie brauchen Geocoding (z. B. Nominatim mit Nutzungsrichtlinie oder eine eigene Gipfeldatenquelle), also eine neue Datenquelle mit Lizenz- und Datenschutzfrage. Die Quellen-Schnittstelle in `js/search.js` (`{ id, label, search(q), open(id) }`) nimmt eine weitere Gruppe ohne Umbau auf.

---

# Landing Page (seit LP1)

Die Startseite `index.html` ist eine statische Seite ohne JavaScript; die Kartenanwendung liegt unter `app.html`. Oben steht ein ruhiger Hero mit genau einem Link, darunter folgen die Abschnitte „Was ist Mountain Radar?“, „Für wen?“, „Aktuelle Informationsquellen“, „Alpine Risk Intelligence“, „Datenquellen & Transparenz“, „Hinweis“ und „Produktvision“ (siehe „Abschnitte seit LP2“).

**Nutzerführung:** Startseite (`index.html`) → Link „Zur Karte“ (Hero) oder Navigationseintrag „Karte“ → Anwendung (`app.html`). Zurück führt die Marke (Emblem und Name) im Header der Anwendung; sie ist ein echter Link nach `./`. Die Adresse der Seite (Wurzel) zeigt die Startseite; wer die Karte direkt will, nutzt `app.html`.

| Bereich | Umsetzung |
|---|---|
| Header | Derselbe Header wie in der Anwendung (UX14: `.mr-header`, `.mr-brand`: Emblem, Wortmarke als `h1`, Claim; dazu die Navigation, LP7). Er ist die **einzige** Markenführung der Seite; der Hero wiederholt weder Logo noch Namen noch Claim. |
| Slogan | „Know before you go.“ als große Überschrift (`.mr-hero__title`, `h2`, Inter 600, 56 px Desktop, 40 px bis 820 px, aus `--mr-text-display` abgeleitet) |
| Einleitung | ein Satz (`.mr-hero__lead`, `--mr-text-xl`, mobil `--mr-text-lg`): „Die aktuelle Lage im Alpenraum – gebündelt auf einer Karte.“ Keine Funktionsliste, keine technischen Details. |
| Aktion | genau ein Link „Zur Karte“ (`.mr-button.mr-button--primary`, siehe Komponenten); bis 560 px volle Breite. Keine zweite Aktion, keine Demo, keine Registrierung. |
| Fläche | ein Foto (`docs/design/mountain-radar-hero.jpg`) als `background` mit Nachtblau-Overlay von links (Deckkraft 0,6, Dunkelmodus 0,76; mobil gleichmäßig von oben); Text links, bündig mit der Marke, mindestens `clamp(420px, 62vh, 640px)` hoch (mobil `clamp(380px, 60vh, 520px)`). Schrift auf dem Bild `--mr-on-primary`, „Zur Karte“ dort weiß mit Deep-Alpine-Blue-Schrift. |
| Fußzeile | der Hinweis aus der Anwendung: „Die Angaben ersetzen keine Tourenplanung vor Ort. Aktuelle Lage bei Hütte, Gemeinde oder Behörde prüfen.“ (keine Quellenangaben; die stehen im Abschnitt „Datenquellen & Transparenz“) |

**Regeln:**

- Nur Tokens und Komponenten aus diesem Styleguide, kein zweites Designsystem; die Regeln stehen im Abschnitt „Landing (LP1)“ von `style.css` und gelten nur mit `<body class="mr-landing">`. Sie nehmen die Regeln der Anwendung zurück (Seite scrollt nie, Karte füllt den Raum), damit die Seite bei niedrigen Fenstern scrollen kann.
- Hell und Dunkel folgen `prefers-color-scheme` über die Tokens, ohne eigene Dunkelwerte.
- **Warmer Landing-Hintergrund (seit LP1b):** `--mr-landing-bg: #EFE5CF` (Sandton, aus der Vorgabe `#EBDFC3` leicht aufgehellt, damit gedämpfter Text 4,78 : 1 statt 4,52 : 1 erreicht) und `--mr-landing-line: #DCD0B5`. Sie ersetzen `--mr-bg` und `--mr-line` nur unter `<body class="mr-landing">`; die Anwendung bleibt bei `#F5F7F6` (sachlich, datenorientiert). Karten bleiben `--mr-surface` (weiß), Abschnitte `--alt` weiß. Im Dunkelmodus entsprechen beide Tokens den Dunkelwerten (`#0E1620`, `#2A3947`). Kontraste auf `#EFE5CF`: Text 12,1 : 1, Link 10,5 : 1, Mountain Green 5,0 : 1.
- **Hero-Bild (LP1b):** Tokens `--mr-hero-image`, `--mr-hero-overlay` (RGB) und `--mr-hero-overlay-a` (Deckkraft). Ein Bild für Hell und Dunkel; nur die Deckkraft des Overlays unterscheidet sich. Keine weiteren Bilder, Illustrationen oder Animationen auf der Startseite.
- Neue Abschnitte kommen unter den Hero; der Hero behält genau einen Link zur Karte, der Inhalt (`main`) insgesamt genau eine Aktion.
- **Navigation (LP7, UX14):** `nav.mr-nav` im Header mit `.mr-nav__list` und `.mr-nav__link` (Regeln am Ende von `style.css`), auf Startseite und Anwendung gleich. Fünf Einträge: Karte (`app.html`), Wetter (`app.html#wetter`), Alpine Risk Intelligence, Datenquellen, Über Mountain Radar (Anker auf vorhandene `h2`). Keine Unterseiten, kein JavaScript auf der Startseite, keine festen Farben (Tokens `--mr-text`, `--mr-link`, `--mr-primary-soft`), Einträge mind. 44 px hoch, nie umbrechend; ≤ 820 px steht die Navigation in einer eigenen Zeile unter der Marke und scrollt waagerecht (ohne Scrollleiste). Neue Abschnitte werden nur dann aufgenommen, wenn sie ein eigenes Ziel verdienen; es gibt keine toten Links und keine leeren Ziele.

**Abschnitte seit LP2** (Regeln im Abschnitt „Landing (LP2)“ von `style.css`): `.mr-section` (`--alt` = Fläche `--mr-surface`) mit `.mr-section__inner` (max. 1080 px), Titel `.mr-section__title` (`h2`, 22 px) und Einleitung `.mr-section__lead` (`--mr-text-lg`, gedämpft, max. 56 Zeichen breit). „Was ist Mountain Radar?“ zeigt fünf `.mr-card.mr-card--raised` mit `.mr-label` als Titel (`h3`) in `.mr-feature-grid` (umbrechendes Raster, mobil eine Spalte); „Für wen?“ zeigt die Zielgruppen als `.mr-card--tight` in `.mr-pills` (`.mr-cluster`). Karten sind reine Information, ohne Link und ohne Schalter. Inhaltsregel: nur Funktionen, die die Anwendung heute hat; Risk Engine, GPX, Geländeanalyse, Routenanalyse und automatische Risikobewertung gehören zu LP4. **LP3 „Aktuelle Informationsquellen“** nutzt dieselben Bausteine (`.mr-section`, `.mr-feature-grid`, `.mr-card--raised`, `.mr-label`) ohne neue Komponente: fünf Karten mit Titel und einem Satz, nur reale Funktionen. **LP4 „Alpine Risk Intelligence“** (`--alt`) trennt Vision und Gegenwart sichtbar: drei Erklärungen (`.mr-vision-text`, `.mr-label` mit `.mr-section__lead`), dann vor der Vision der Block „Heute verfügbar“ (`.mr-label` mit `.mr-section__lead`, ohne Badge und ohne Karten), dann die Zwischenüberschrift „Vision“ mit `.mr-badge.mr-badge--upcoming` („Noch nicht verfügbar“) und die Zukunftsthemen als einfache `.mr-card` in `.mr-vision-grid` (nicht `--raised`, jeder Text beginnt mit „Ziel:“). Zukunftsthemen stehen nur in diesem Abschnitt, ohne Link, ohne KI-Begriffe. **LP5 „Datenquellen & Transparenz“** nutzt wieder `.mr-feature-grid` mit `.mr-card--raised` (zusätzlich `.mr-source-grid`: die Quelle als `strong` in `--mr-text`, ein Satz gedämpft zur Aktualität; sechs Karten) und darunter einen Abschnitt „Hinweis“ (`--alt`, `.mr-notice-list` aus drei `.mr-section__lead`). Nur Quellen, die die Anwendung heute nutzt; keine Links, keine geplanten Quellen. **LP6 „Produktvision“** (normale Fläche, nach dem Hinweis) nutzt `.mr-vision-text` wie LP4 (vier `.mr-label` mit `.mr-section__lead`, ohne Karten) und endet mit einem Schlusssatz (`.mr-vision-closing`), in dem der Slogan als `strong` in `--mr-text` steht. Inhaltsregel: sachlich und in Du-Form, keine Superlative, keine Startup- oder Investorensprache, keine Sicherheitsversprechen, keine Zukunftsfunktionen, keine Aktion. Hero und Abschnitte stehen gemeinsam in `<main>`; `.mr-landing main` nimmt das Kartenraster der Anwendung zurück.
- Test: `scripts/test_landing.html` (in `scripts/run_js_tests.py`) prüft Marke, Claim, Slogan, die LP2- bis LP6-Abschnitte, die LP7-Navigation (Einträge, keine toten Links), die LP8-Metadaten (Titel, Beschreibung, Open Graph, Twitter/X, Vorschaubild 1200 × 630) (bei LP5 nur reale Quellen, bei LP6 keine Floskeln) (fünf Bereiche, Zielgruppen, keine Zukunftsbegriffe), genau eine Aktion im Inhalt mit erreichbarem Ziel, keine Skripte, Überlauf bei 1440, 390 und 320 px, niedriges Fenster und den Rückweg aus der Anwendung.

---

# Wetter-Panel im Header-Menü (seit UX12, im durchgehenden Header seit UX14)

Die frühere Menüleiste (UX12, `.mr-menubar`) gibt es nicht mehr: „Wetter“ und der Link zu den Datenquellen sind Einträge der Navigation des durchgehenden Headers (siehe „Header“). Der Datenstatus-Leiste von früher entspricht nichts Sichtbares mehr. Die Einträge der Anwendung:

| Eintrag | Art | Wirkung |
|---|---|---|
| Karte | Link (`app.html`, `aria-current="page"`) | die Anwendung selbst |
| Tour planen | Knopf (`#menu-plan`) | ohne Route und ohne laufende Planung wie „Route planen“; sonst führt er zum Routenpanel (Details auf, mobil Sheet halb offen, Fokus auf den Planer bzw. „Weiter planen“) und verwirft nichts; `app.html#planen` startet die Planung beim Laden |
| Wetter | Knopf (`#menu-wx`, `aria-expanded`, `aria-controls="wx-panel"`) | klappt das **Wetter-Panel** unter dem Header auf und zu (Fokus in die Suchzeile); `app.html#wetter` öffnet es beim Laden |
| Mehr | `<details id="menu-more">` | Aufklappmenü mit Alpine Risk Intelligence, Datenquellen, Über Mountain Radar |
| – darin | Links (`index.html#lp4-ari`, `#lp5-daten`, `#lp2-was`) | dieselben Ziele wie auf der Startseite |

**Wetter-Panel** (`.mr-wxpanel`, `#wx-panel`, Kind von `.mr-header`, `position: absolute; top: 100%`): liegt über der Karte (`z-index` des Headers 1500, über den Kartenebenen, unter der Trefferliste der Suche), volle Breite, Inhalt höchstens 720 px, scrollt für sich bei geringer Höhe. Inhalt von oben nach unten: Suchzeile „Ort suchen“ (Combobox mit Trefferliste wie die globale Suche, Klassen `.mr-search--block`, `.mr-search__panel` …), Knöpfe „Für Kartenmitte“ und „Mein Standort“, Ortsbezeichnung (`#wx-place`, `.mr-label`), Wetterkarte (`#wx`, Inhalt von `js/weather.js`), Hinweiszeile mit dem Datenschutzhinweis zur Ortssuche. Die Wetterkarte der Seitenleiste entfällt; ein Klick auf die Karte lädt das Wetter weiter in dieses Panel (und ins Punktinfo-Popup), ohne es zu öffnen.

**Bedienung:** Eingabe ab 2 Zeichen, nach 300 ms Pause eine Abfrage an die Open-Meteo-Ortssuche (DATENQUELLEN.md); Pfeil ab/auf wählt, Enter nimmt den gewählten (sonst den ersten) Treffer, Esc schließt zuerst die Trefferliste, dann das Panel (Fokus zurück auf „Wetter“). Ein Treffer setzt die Karte (Zoom 11) und lädt das Wetter dort; die Ortsbezeichnung nennt Ort und Region. Meldungen: „Keine Orte für …“, „Die Ortssuche ist gerade nicht erreichbar.“ Mobil (bis 820 px) sind Suchzeile und Knöpfe mindestens 44 px hoch. Module: `js/weather_menu.js` (Oberfläche), `js/geocode_logic.js` (rein, `scripts/test_geocode_logic.html`); Test der Oberfläche `scripts/test_weather_menu.html`.

---

# Datenstatus (seit D5, seit UX12 unsichtbar)

Die frühere sichtbare Datenstatus-Leiste ist seit UX12 durch das Header-Menü ersetzt. Der Status bleibt als unsichtbarer Block `#statusbar` (`.mr-visually-hidden`, `aria-label="Datenstatus"`) erhalten: Die Module melden weiter mit `setSourceStatus()`, Screenreader und Tests lesen Name, Zustand und Text. Die folgenden Angaben zu Einträgen, Zuständen und Regeln gelten unverändert für diesen Block; Punkt, Farbe, seitliches Scrollen und Leistenhöhe entfallen.

Ursprüngliche Beschreibung der Leiste:

Schmale Zeile direkt unter dem Header (`.mr-statusbar`, Fläche `--mr-bg`, unten 1 px Linie). Sie schafft Vertrauen, indem sie je Datenquelle zeigt, ob und wann Daten geladen wurden. Aufbau je Eintrag: Punkt (Zustand), Name als `.mr-label`, Text mit dem echten Wert; Liste als `.mr-cluster`. Seit 06.12.2026 ist die Leiste in jeder Breite einzeilig und scrollt seitlich (vorher brach sie am Desktop um; kamen beim Planen „Route“ und „Höhenmodell“ hinzu, rutschte die Karte um rund 35 px). Ihre Höhe ändert sich nie; keine sichtbare Scrollleiste, der rechte Rand ist ausgeblendet (Hinweis auf weitere Einträge), am Desktop scrollt ein senkrechtes Mausrad die Leiste seitlich (`js/status_bar.js`), mit Fokus die Pfeiltasten. Die Reihenfolge stellt die wichtigsten Quellen nach vorn. Mobil (bis 820 px, D11) läuft die Leiste ebenso einzeilig horizontal (Punkt, Name und Wert nebeneinander, mind. 44 px hoch, die Leiste selbst scrollt, nie die Seite; ein ausgeblendeter rechter Rand zeigt, dass sie weiterläuft; per Tastatur fokussierbar).

Reihenfolge (`SOURCES` in `js/status_bar.js`): Sperrungen & Hinweise, Schutzgebiete, Lawinenlage, Wetter, Route, Sonne und Schatten, Hangneigung, Sonne und Schatten (Karte), Höhenmodell. Die ersten vier stehen immer da (Lawinenlage vor dem ersten Einblenden mit „wird beim Einblenden geladen“); die übrigen sind verborgen (Zustand `none`), bis es sie gibt: Route nach dem Laden oder Planen einer Route, Sonne und Schatten nach der ersten Berechnung auf einer Route, Hangneigung und Sonne und Schatten (Karte) bei eingeschaltetem Layer, Höhenmodell nach der ersten Höhenabfrage.

| Zustand (`data-state`) | Punkt | Bedeutung | Beispiel |
|---|---|---|---|
| `ok` | grün (`--mr-success`) | erfolgreich geladen | „1.245 Einträge · Stand heute 06:51“ |
| `limited` | gelb (`--mr-notice`) | geladen, aber eingeschränkt | „Kein aktueller Bericht · zuletzt 02.05.“ |
| `unavailable` | grau (`--mr-text-muted`) | nicht verfügbar oder noch nicht geladen | „nicht abrufbar“, „wird beim Einblenden geladen“ |
| `loading` | grauer Ring | wird gerade geladen | „wird geladen …“ |
| `error` | rot (`--mr-closure`) | Ladefehler, der auch sonst als Fehler angezeigt wird | „nicht verfügbar“ |

Regeln:

- **Nur echte Werte.** Anzahl, Zeitstempel und Berichtsstatus kommen aus den geladenen Daten, sonst steht nichts oder der ehrliche Ladezustand da. Keine Standardtexte, keine geschätzten oder simulierten Zeiten. Fehlt ein Zeitstempel (Schutzgebiete), wird nur die Anzahl gezeigt.
- **Rot nur dort, wo es heute schon eine rote Fehleranzeige gibt** (Sperrungen: Datei nicht ladbar; Lawinenlage: Quelle nicht ladbar). Fehler ohne rote Anzeige (Wetter, Schutzgebiete) sind grau.
- Der Zustand steht zusätzlich als Text für Screenreader (`.mr-visually-hidden`); Farbe ist nie der einzige Hinweis, der Wert steht immer daneben.
- Module melden mit `setSourceStatus(id, state, text)` (`js/status_bar.js`); Zustand und Text berechnet `js/status_bar_logic.js` (rein, getestet mit `scripts/test_status_bar_logic.html`).
- Welche Quelle welchen Zeitstempel liefert: DATENQUELLEN.md, Abschnitt „Zeitstempel und Datenstatus“.

---

# Eigene Route (seit RI3)

- **Linie:** `--mr-route` (hell `#6B2E8F`, dunkel `#D2A8F5`), 4 px, darunter eine Kontur in `--mr-surface` (8 px, 90 % Deckkraft), damit die Linie auf OpenStreetMap und OpenTopoMap lesbar bleibt. Violett kommt weder in den Lawinenstufen noch bei Sperrungen, Hinweisen oder Schutzgebieten vor; die Warnfarben bleiben unverändert.
- **Start und Ziel:** Punkte mit `--mr-surface`-Rand, Start in `--mr-success`, Ziel in `--mr-text`; zusätzlich per Tooltip „Start“ und „Ziel“ benannt (nicht nur Farbe). Dieselben Punkte stehen in der Legende „Meine Route“.
- **Karte „Route“** in der Seitenleiste bzw. im Sheet: `.mr-card` mit Titel, Knöpfen „GPX laden“ und „Route entfernen“ (ab Touch 44 px, wie alle Kartenknöpfe) und einer Infozeile (Name, Punktzahl, Hinweise). Seit RI4 folgt darunter die Routenstatistik als `.mr-kv` (Länge, Anstieg, Abstieg, höchster und tiefster Punkt, Dauer nur mit Zeitstempeln) und ein gedämpfter Methodenhinweis (`.mr-text-muted.mr-text-sm`); ohne Höhen steht „Höhen: keine Höhendaten in der Datei“. Ohne Route nur der Knopf. Ebene, Legende und der Eintrag „Route“ der Datenstatus-Leiste erscheinen erst nach dem ersten Laden.
- **Höhenprofil (seit RI5)** in der Routenkarte unter der Statistik: SVG ohne Bibliothek, Linie in `--mr-route` (2 px) mit Fläche in `--mr-route` bei 14 % Deckkraft, Gitter in `--mr-line`, Beschriftung in `--mr-text-muted` (11 px, Höhe in m links, Kilometer unten). Die gewählte Stelle zeigt eine gestrichelte senkrechte Linie in `--mr-text` und einen Punkt in `--mr-route` mit `--mr-surface`-Rand; ein Textfeld darunter nennt Kilometer und Höhe (nicht nur Grafik). Das Diagramm ist ein Schieberegler (`role=slider`, Pfeiltasten, Bild auf/ab, Pos1, Ende, Esc blendet aus; Fokusring in `--mr-route`) und hat eine Textalternative mit Kerndaten. Auf der Karte erscheint dieselbe Stelle als Punkt in `--mr-route` (Klasse `mr-route-pos`). Mobil scrubbt man per waagerechtem Wischen (`touch-action: pan-y`), senkrechtes Wischen scrollt weiter das Sheet.
- **Texte aus der Datei** (Name, Warnungen) werden nur über `textContent` oder `esc()` ausgegeben.
- **Meine Routen (seit RI6)** in der Routenkarte unter dem Profil, durch `.mr-divider-top` abgesetzt und erst mit mindestens einer gespeicherten Route sichtbar: Titel als `.mr-label`, je Route ein Eintrag (`.mr-saved__item`, Rand `--mr-line`, Grund `--mr-bg`) mit Name (fett), gedämpfter Zeile „Länge · gespeichert Datum“ und Knöpfen Öffnen, Umbenennen, Exportieren, Löschen (Knöpfe tragen ein `aria-label` mit dem Routennamen; ab Touch 44 px wie alle Kartenknöpfe). Die geöffnete Route zeigt statt „Öffnen“ ein `.mr-badge` „Geöffnet“. Umbenennen ersetzt die Knöpfe durch ein Textfeld (Fokusring `--mr-route`) mit Speichern und Abbrechen. Darunter steht gedämpft der Hinweis, dass die Routen nur auf diesem Gerät liegen und eine Browserbereinigung sie löschen kann.
- **Entlang der Route (seit RI8)** in der Routenkarte unter dem Profil, durch `.mr-divider-top` abgesetzt, nur mit geöffneter Route: Titel als `.mr-label`, neutrale Kopfzeile („Die Route berührt …“ bzw. „Keine Überschneidung mit der Route.“ bzw. „Noch nicht vollständig geprüft.“), je Quelle eine Gruppe mit `.mr-label`-Überschrift und Einträgen als Knöpfe (`.mr-ctx__item`: Rand `--mr-line`, Grund `--mr-bg`, Name fett, darunter gedämpft Kategorie bzw. Zeitraum und Kilometerbereich; Fokusring und Hover-Rand in `--mr-route`). Darunter gedämpft die Zeile „Datenbestand gesamt“ (Gesamtzahl und Stand je Quelle, getrennt von den Treffern), ungeprüfte Quellen und der Satz, dass fehlende Treffer keine Aussage über Risiken sind. Keine Warnfarben und keine Bewertungswörter („Konflikt“, „gefährlich“); die Farben der Daten bleiben nur in deren Popups.
- **Hervorhebung auf der Karte (RI8):** Betroffene Routenabschnitte tragen über der Routenlinie eine gepunktete Linie in `--mr-surface` (3 px, Klasse `mr-route-hit`); sie ändert weder Routenfarbe noch Warnfarben und ist nicht anklickbar.
- **Lawinenlage entlang der Route (seit RI9b)** in der Routenkarte unter „Entlang der Route“, gleiche Bauweise (Titel `.mr-label`, Kopfzeile, Einträge als Knöpfe `.mr-ctx__item`). Der Kopf eines Eintrags (`.mr-ctx__head`) zeigt das bestehende Stufenfeld (`.av-chip` mit den Stufenfarben der Lawinenlage, bei Unsicherheit mit `av-uncertain`) vor Region und Kilometerbereich; darunter Stufentext, gedämpft Höhe, Hinweise und Lawinenprobleme. Quelle, Stand und Links stehen als gedämpfte Zeile unter dem Knopf (nicht im Knopf, wegen verschachtelter Bedienelemente). Ohne gültigen Bericht erscheint kein Stufenfeld, nur der Text „Kein aktueller Lagebericht“. Der Hinweis „Regionalbericht, keine einzelne Route“ steht immer am Ende des Blocks; die Lawinenlage nutzt hier nie Wörter wie „sicher“ oder „frei“.
- **Wetter entlang der Route (seit RI10b)** in der Routenkarte unter der Lawinenlage, durch `.mr-divider-top` abgesetzt, nur mit geöffneter Route. Zuerst nur das Angebot: Titel `.mr-label`, Satz, gedämpfter Datenschutzhinweis und der Knopf „Wetter laden“ (Abruf nie automatisch). Danach je Stützpunkt ein Eintrag (`.mr-saved__item`) mit Titel (Rolle und Kilometer) und `.mr-kv` (Wetter, Temperatur, Wind/Böen, Niederschlag, Heute, Nullgradgrenze, Schneefallgrenze (nur beim GeoSphere-Modell), Höhe der Route, Modellhöhe); Fehler je Punkt als gedämpfter Satz, bei Ausfall der Knopf „Erneut versuchen“. Nullgradgrenze und Höhe der Route stehen gleichrangig untereinander, ohne Farbe, Pfeil oder Wertung. Darunter gedämpft Stand und Quelle.
- **Vollbreiten-Panel (seit CT-2):** Ab 1200 px (mit `mr-floating`) und mit geladener Route trägt das Routenmenü die Klasse `mr-routebar--wide` (gesetzt von `js/route_bar.js`) und liegt über die ganze Breite am unteren Rand der Karte (Fläche `--mr-surface`, `--mr-shadow-up`, oben `--mr-radius-lg`). Höhe höchstens 55 % der Karte, die Details scrollen für sich (höchstens `min(40vh, 340px)`). `js/route_bar.js` meldet die Panelhöhe als `--mr-panel-h` an `main`; Seitenleiste, Dock, Reiter und Quellenangabe enden darüber. Reihenfolge von oben nach unten: Höhenprofil, Befund-Zusammenfassung, Blöcke als Text im Raster (Statistik, Entlang der Route, Lawinenlage, Wetter, Meine Routen; CSS `order`, die Reihenfolge der Bedienelemente bleibt gleich). Unter 1200 px bleibt das Bottom Sheet unverändert; die Zusammenfassung ist dort nicht dargestellt (`display: none`).
- **Befund-Zusammenfassung „Was erwartet mich?“ (seit CT-2)** (`div#route-summary`, `js/route_summary.js`, Logik `js/route_summary_logic.js`, Test `scripts/test_route_summary_logic.html` und `scripts/test_routebar.html`): `h3.mr-label`, eine Kopfzeile mit Anzahl der Einträge und Quellen, je Quelle (Schutzgebiete, Sperrungen und Hinweise, Lawinenlage, Wetter) eine Gruppe mit `h4.mr-label` und Einträgen als `.mr-saved__item`; im Eintrag Name und Abschnitt in km (`.mr-summary__km`), Zeilen mit den Werten, darunter gedämpft „Quelle: … · Stand: …“. Der Abschnitt „Nicht berücksichtigt“ nennt nicht geladene, nicht verfügbare oder (Wetter) nicht abgerufene Quellen und Lücken der Lawinenregionen. Ohne Ergebnisse steht ein klarer Hinweis. Nur Tokens, keine Warnfarben, keine Bewertungswörter, keine Empfehlung. Die Zusammenfassung nutzt nur Ergebnisse, die die Blöcke ohnehin berechnen (`setSummaryPart`); sie ruft keine Quelle selbst ab.
- **Tourenplaner (seit TP-1, überarbeitet 06.12.2026)** (`div#route-planner.mr-planner`, `js/planner.js`, Logik `js/planner_logic.js`, Tests `scripts/test_planner.html`): Knopf „Route planen“ im Kopf des Routenmenüs vor „GPX laden“; während der Planung sind die Ladeknöpfe verborgen, der Planerblock steht zuoberst in den Routendetails. **Ort während der Planung:** `js/route_bar.js` setzt das Routenmenü als erste Karte in die Seitenleiste: am Desktop in die linke Spalte (die Karte bleibt frei, die Spalte scrollt; nur bei ausgeblendeter Spalte bleibt es am unteren Rand mit Details höchstens `min(34vh, 300px)`), klassisch und mobil vor Wetter und Sperrungen. Aufbau von oben nach unten, entlang des Ablaufs der Planung (UX13, 07.12.2026): Textfeld „Name der Route“ (zuoberst, Fokusring `--mr-route`), Knöpfe Rückgängig, Wiederholen (`aria-keyshortcuts`) und Umkehren, `.mr-segment` „Routing auf Wegen | Luftlinie“ mit „Auf alle Abschnitte anwenden“ (nur bei abweichenden Abschnitten), Bedienhinweis, Statuszeile (`role=status`: Punkte, Abschnitte, Länge, Anstieg, laufende Berechnungen), Hinweise je Problem (`.mr-planner__issue`, linker Rand `--mr-text-muted`, keine Warnfarbe: Routing fehlgeschlagen mit „Luftlinie verwenden“ und „Erneut versuchen“, Höhen fehlen mit „Höhen erneut abrufen“), Link „Fehlt ein Weg oder ist er falsch? In OpenStreetMap melden“, zuunterst „Planung abschließen“ als Primärknopf (`button.primary`, gesperrt unter zwei Punkten und solange Routing oder Höhen laufen; der Grund steht daneben und ist per `aria-describedby` verbunden) und „Verwerfen“ bzw. „Abbrechen“ (wenn es eine vorherige Route gibt, zu der es zurückgeht). Es gibt keine Überschrift, keine Knöpfe „Punkt in Kartenmitte setzen“ und „Letzten Punkt entfernen“, keine Quellenzeile „Wegführung“ und keinen Datenschutz-Erklärtext im Planer; BRouter, Ersatzdienst und der Datenschutzhinweis stehen im Fußzeilenmenü „Quellen und Lizenzen“. Während der Planung zeigt die Karte ein Fadenkreuz, Doppelklick-Zoom ist aus, und alle Kartenobjekte außer den Planer-Elementen (`.mr-plan-interactive`) lassen Klicks durch.
- **Planerleiste mobil (TP-1):** `.mr-planbar` als Leaflet-Steuerelement unten links, nur bis 820 px und nur während der Planung sichtbar: Fläche `--mr-surface`, Rand `--mr-line`, `--mr-radius-lg`, `--mr-shadow-md`, volle Breite abzüglich Rand, über der Quellenangabe; oben einzeilig der Zustand (Punkte, Länge, „wird berechnet“), darunter drei gleich breite Knöpfe (mind. 44 px): Rückgängig, Mehr (öffnet das Sheet auf „half“ mit dem Planer obenauf), Fertig (Primärknopf). Die Legendenkarte tritt währenddessen zurück; der Griff des Sheets nennt „Route planen · n Punkte · Länge“.
- **Wegpunkte und Abschnitte auf der Karte (TP-1):** Wegpunkte als nummerierte Kreise (`.mr-plan-wp`, 26 px, `L.divIcon`, Fläche `--mr-route`, Start `--mr-success`, Ziel `--mr-text`, Rand `--mr-surface`, Nummer in `--mr-surface` (Kontrast hell und dunkel), `title`/`alt` „Start“, „Punkt n“, „Ziel“, `aria-label` mit „Punkt n von m“), ziehbar (Vorschau der Nachbarabschnitte als gerade, gepunktete Linie; Berechnung beim Loslassen). Abschnitte in `--mr-route` (5 px) über einer Kontur in `--mr-surface` (10 px): Routing durchgezogen (`.mr-plan-leg--route`), Luftlinie gestrichelt (`.mr-plan-leg--straight`, 12 8), in Berechnung gepunktet in `--mr-text-muted` (`.is-pending`), ohne Routing fein gepunktet in `--mr-text-muted` (`.is-failed`); keine Warnfarbe, der Zustand steht immer auch als Text im Planer. Über jedem Abschnitt liegt eine unsichtbare Trefferfläche (`.mr-plan-hit`, 18 px, mit Touch oder bis 820 px 28 px). Ein Doppelklick setzt einen Punkt und öffnet kein Popup; ein Klick, der nur ein offenes Popup schließt, setzt keinen Punkt. Klick auf einen Punkt oder Abschnitt öffnet ein Popup im gemeinsamen Popup-System (`.mr-popup.mr-popup--plan`: Titel, gedämpfte Zeile mit Koordinaten bzw. Modus und Länge, Knöpfe „Punkt entfernen“ bzw. „Punkt hier einfügen“, „Als Luftlinie“/„Mit Routing berechnen“, „Erneut versuchen“; mobil 44 px). Nach dem Abschluss zeichnet `route.js` die Route wie eine Datei (Linie, Start, Ziel); der Routen-Badge heißt dann „Geplante Route“ und das Popup nennt, dass nur die Punkte an den Routingdienst gingen.
# Visuelle Prioritäten

1. Orientierung vor Dekoration
2. Klarheit vor visuellem Aufwand
3. Risikowahrnehmung durch konsistente Farb- und Musterlogik
4. Lesbarkeit in der Karte und im UI
5. Funktionalität und Sicherheit vor Design-Exzess

---

# Zusammenfassung

Mountain Radar verwendet ein hochwertiges, alpine, robuste und professionelle Farb- und Gestaltungssprache: Deep Alpine Blue als Kernfarbe, Mountain Green als sekundärer Akzent, zusammen mit klaren Warnfarben und einer stark funktional ausgerichteten Kartendarstellung. Ziel ist eine visuelle Sprache, die in kritischen Momenten schnell verständlich und verlässlich wirkt.

---

# Regeln für Design-Änderungen

Diese Regeln gelten für jede Design-Änderung.

**Referenzmaterial in `docs/design/`:** `mountain-radar-desktop-mockup.svg` (Desktop-Mockup 1920 × 1080), `mountain-radar-app-icon-m.svg` (App-Icon), `mountain-radar-main-hauptlogo.svg` (Hauptlogo), `mountain-radar-emblem.svg`, `komponenten.html` (Komponentenübersicht).

**Umgang mit dem Mockup:**
- Es zeigt erfundene Beispieldaten (Courmayeur, Steinadler, „Weather confidence 92 %“). Diese kommen nie in die Anwendung (Projektregel: keine Platzhalterdaten). Übernommen werden Struktur und Optik, nicht Inhalte.
- Mikro-Labels im Mockup sind 10 bis 11 px und hellgrau; in der Anwendung gelten mindestens 12 px und WCAG-AA-Kontrast (4,5 : 1).
- Das Mockup ist ein fester 1920-px-Entwurf; Mobile wird separat gestaltet.

**Mockup-Elemente ohne Funktion dahinter** werden nicht angezeigt, auch nicht als Platzhalter: „Analyze Route“ als eigener Einstieg (die Auswertung läuft automatisch je Route), Risk Insights und Risk Analysis (Alpine Risk Engine), Layer „Terrain Risk“ und „Infrastructure“, Saved Areas und Avatar (Konto), Weather confidence und Gewitterrisiko. Entsteht eine solche Funktion, bringt sie ihre Oberfläche gleich mit Tokens und Komponenten dieses Styleguides mit. Aufgaben dazu stehen nur in [ROADMAP.md](ROADMAP.md), Analyseverfahren und Hinweistexte in [METHODEN.md](METHODEN.md).

**Querschnittsregeln für jeden Design-PR:**
- Keine Funktionsänderung, keine neuen Datenquellen (Ausnahme: ausdrücklich genannte Mini-PRs).
- Screenshots Desktop (1440) und Mobil (390), hell und dunkel, vorher und nachher.
- Tastaturbedienung, Fokus-Sichtbarkeit, Kontrast AA und `prefers-reduced-motion` beachten.
- Lawinen- und Warnfarben bleiben unverändert.
- Keine externen Ressourcen (Schriften, Icons) ohne Self-Hosting.
- Nach jedem PR STYLEGUIDE und ROADMAP (Plattform-Landkarte) prüfen.

**Grundentscheidungen:** Schrift Inter (selbst gehostet), Farbwerte des Styleguides als Basis, Emblem im Header mit HTML-Text für Wortmarke und Claim, durchgehender Header mit Navigation auf Startseite und Anwendung (LP7, UX14), Bottom Sheet mit drei Zuständen mobil (D11).
