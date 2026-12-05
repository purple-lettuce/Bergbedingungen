export const meta = {
  name: 'crunchtime-qualitaet',
  description: 'Qualitätsprüfung von crunchtime: Tests, Doku, Größen, Sicherheit und Datenschutz. Schreibt einen Bericht, ändert keinen Code',
  whenToUse: 'Regelmäßig und vor jeder Präsentation. args: { datum }',
  phases: [
    { title: 'Prüfen', detail: 'vier Prüfbereiche parallel' },
    { title: 'Bericht', detail: 'Ampel und Befundliste schreiben' },
  ],
}

const INT = 'D:\\Bergbedingungen-int'
const BERICHTE = 'D:\\Bergbedingungen-berichte'
const ROLLEN = 'D:\\Bergbedingungen\\.claude\\workflows\\rollen\\'

// Modell für alle Rollen. Opus steht nicht zur Verfügung, Sonnet 5.5 ist das stärkste verfügbare Modell.
const MODELL = 'claude-sonnet-5-5'

const BEREICH_SCHEMA = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['gruen', 'gelb', 'rot'] },
    befunde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          schwere: { type: 'string', enum: ['blocker', 'mangel', 'hinweis'] },
          ort: { type: 'string' },
          beschreibung: { type: 'string' },
        },
        required: ['schwere', 'ort', 'beschreibung'],
      },
    },
    kennzahlen: { type: 'string' },
  },
  required: ['status', 'befunde', 'kennzahlen'],
}

const BERICHT_SCHEMA = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['gruen', 'gelb', 'rot'] },
    datei: { type: 'string' },
    zusammenfassung: { type: 'string' },
  },
  required: ['status', 'datei', 'zusammenfassung'],
}

const BEREICHE = [
  {
    key: 'tests',
    titel: 'Tests',
    auftrag: 'Führe `python scripts/run_js_tests.py --require-browser` aus. Ohne --require-browser gilt der Lauf nicht. Führe danach jede Datei scripts/test_*.py einzeln mit `python scripts/test_<name>.py` aus. Jeder Fehlschlag ist ein blocker. Live-Abrufe (Netz) gesondert kennzeichnen, nicht als Fehler werten, wenn nur der Abruf scheitert. Kennzahlen: bestanden und fehlgeschlagen je Datei.',
  },
  {
    key: 'doku',
    titel: 'Dokumentation',
    auftrag: 'Prüfe docs/ROADMAP.md: Plattform-Landkarte, Implementierungs-Checkliste und Versionshistorie widersprechen sich nicht (Status, Datum, neueste Versionsnummer). Prüfe, dass README.md und docs/DATENQUELLEN.md keine Aussage enthalten, die die Roadmap widerlegt. Widersprüche sind mangel. Keine Stilfragen.',
  },
  {
    key: 'budget',
    titel: 'Ladezeit und Dateigrößen',
    auftrag: 'Lies app.html und ermittle alle Skripte und Stylesheets, die beim Start geladen werden. Miss deren Größe, dazu Schriften und Datendateien, die die Seite beim Start lädt. Summiere je Typ. Lies den neuesten Bericht in BERICHTE (qualitaet-*.md), falls vorhanden, und melde Zunahmen über 10 % als mangel. Eine Browser-Messung ist nicht Teil dieser Prüfung.',
  },
  {
    key: 'sicherheit',
    titel: 'Sicherheit und Datenschutz',
    auftrag: 'Prüfe statisch: keine Schlüssel, Tokens oder Zugangsdaten in Code oder Dokumenten (typische Muster suchen). Keine Übertragung von Routen- oder GPX-Inhalten an externe Dienste. Fremde Texte (Lawinenberichte, API-Antworten) nicht per innerHTML ohne Escaping. Keine Requests an Hosts, die nicht in docs/DATENQUELLEN.md stehen. Jeder Fund mit Datei und Zeile.',
  },
]

const ergebnisse = await parallel(BEREICHE.map(b => () =>
  agent(`Lies zuerst ${ROLLEN}qualitaet.md und befolge es.

Prüfbereich: ${b.titel}
Arbeitsverzeichnis: ${INT} (Branch crunchtime). Ändere keinen Code und committe nichts.

Auftrag: ${b.auftrag}`, { label: `q:${b.key}`, phase: 'Prüfen', schema: BEREICH_SCHEMA, model: MODELL })
    .then(r => (r ? { bereich: b.titel, ...r } : null))
))

const gueltig = ergebnisse.filter(Boolean)
if (gueltig.length < BEREICHE.length) log(`${BEREICHE.length - gueltig.length} Prüfbereich(e) ohne Ergebnis, im Bericht genannt`)

const bericht = await agent(`Lies zuerst ${ROLLEN}qualitaet.md, Abschnitt Bericht, und befolge es.

Datum: ${args.datum}
Ergebnisse der Prüfbereiche (JSON):
${JSON.stringify(gueltig, null, 2)}
Prüfbereiche ohne Ergebnis: ${BEREICHE.length - gueltig.length}

Schreibe den Bericht nach ${BERICHTE}\\qualitaet-${args.datum}.md. Verzeichnis anlegen, falls es fehlt. Gib Gesamtampel, Dateipfad und Zusammenfassung zurück.`, { label: 'bericht', phase: 'Bericht', schema: BERICHT_SCHEMA, model: MODELL })

return { datum: args.datum, bericht, bereiche: gueltig }