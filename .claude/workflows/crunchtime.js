export const meta = {
  name: 'crunchtime-arbeitspakete',
  description: 'Arbeitspakete umsetzen, prüfen, freigeben (commit) und in den Integrationszweig crunchtime übernehmen',
  whenToUse: 'Für Arbeitspakete aus dem fixierten Crunchtime-Plan. args: { datum, wps: [{ id, slug, titel, auftrag, abnahme, dateien, abhaengig }] }',
  phases: [
    { title: 'Entwickeln', detail: 'Entwickler-Agent je Arbeitspaket im eigenen Worktree' },
    { title: 'Prüfen', detail: 'Prüfer-Agent: Befunde zurück an den Entwickler oder Freigabe und Commit' },
    { title: 'Integrieren', detail: 'Merge in crunchtime, Tests, bei Fehler Revert' },
  ],
}

const REPO = 'D:\\Bergbedingungen'
const WT = 'D:\\Bergbedingungen-wt'
const INT = 'D:\\Bergbedingungen-int'
const ROLLEN = REPO + '\\.claude\\workflows\\rollen\\'
const MAX_RUNDEN = 3
const MODELL_ENTWICKLER = 'claude-sonnet-5-5'
const MODELL_PRUEFER = 'claude-opus-5-5'
const MODELL_INTEGRATOR = 'claude-sonnet-5-5'

const ENTWICKLER_SCHEMA = {
  type: 'object',
  properties: {
    status: { type: 'string', enum: ['fertig', 'blockiert'] },
    zusammenfassung: { type: 'string' },
    geaendert: { type: 'array', items: { type: 'string' } },
    tests: { type: 'string' },
    testseite: { type: 'string' },
    roadmap: { type: 'string' },
    doku: { type: 'string' },
    frage: { type: 'string' },
  },
  required: ['status', 'zusammenfassung', 'geaendert', 'tests', 'testseite', 'roadmap', 'doku', 'frage'],
}

const PRUEFER_SCHEMA = {
  type: 'object',
  properties: {
    freigabe: { type: 'boolean' },
    befunde: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          schwere: { type: 'string', enum: ['blocker', 'mangel', 'hinweis'] },
          datei: { type: 'string' },
          beschreibung: { type: 'string' },
          behebung: { type: 'string' },
        },
        required: ['schwere', 'datei', 'beschreibung', 'behebung'],
      },
    },
    testergebnis: { type: 'string' },
    commit: { type: 'string' },
  },
  required: ['freigabe', 'befunde', 'testergebnis', 'commit'],
}

const INTEGRATOR_SCHEMA = {
  type: 'object',
  properties: {
    ok: { type: 'boolean' },
    konflikt: { type: 'boolean' },
    konfliktdateien: { type: 'array', items: { type: 'string' } },
    merge: { type: 'string' },
    notiz: { type: 'string' },
  },
  required: ['ok', 'konflikt', 'konfliktdateien', 'merge', 'notiz'],
}

// Jedes WP meldet am Ende seinen Status; Abhängige warten darauf.
const sperren = {}
for (const wp of args.wps) {
  let aufloesen
  const p = new Promise(r => { aufloesen = r })
  sperren[wp.id] = { p, aufloesen }
}

// Integrationen laufen nacheinander, sonst konkurrieren Merges im selben Worktree.
let integrationsKette = Promise.resolve()
function integrieren(schritt) {
  const lauf = integrationsKette.then(schritt)
  integrationsKette = lauf.catch(() => null)
  return lauf
}

const liste = items => items.map(i => '- ' + i).join('\n')

function entwicklerPrompt(wp, befunde, konflikt, runde) {
  let aufgabe = 'Erste Runde: Umsetzung beginnen. Im Worktree kann unkommittierter Stand eines früheren, abgebrochenen Laufs liegen: zuerst git status und Diff ansehen, darauf aufbauen, nichts verwerfen (kein checkout, reset, stash oder clean).'
  if (befunde) aufgabe = 'Befunde des Prüfers aus der letzten Runde, alle abarbeiten:\n' + befunde
  if (konflikt) aufgabe = `Beim Übernehmen in crunchtime gab es einen Merge-Konflikt. crunchtime hat sich seit deiner Basis geändert. Konfliktierende Dateien: ${konflikt.join(', ')}.
Führe im Worktree \`git -C ${WT}\\${wp.slug} merge crunchtime\` aus, löse die Konflikte so, dass die Änderungen von crunchtime erhalten bleiben und die Abnahmekriterien gelten. Stage die gelösten Dateien, teste erneut und schließe den Merge mit \`git commit --no-edit\` ab. Das ist die einzige Ausnahme von „Du committest nicht“.`

  return `Lies zuerst ${ROLLEN}entwickler.md und befolge es.

Arbeitspaket ${wp.id}: ${wp.titel}
Worktree: ${WT}\\${wp.slug} (Branch ap/${wp.slug}, Basis crunchtime)
Falls der Worktree fehlt, anlegen mit: git -C ${REPO} worktree add ${WT}\\${wp.slug} -b ap/${wp.slug} crunchtime
Runde ${runde} von ${MAX_RUNDEN}

Auftrag:
${wp.auftrag}

Abnahmekriterien:
${liste(wp.abnahme)}

Betroffene Dateien (Richtwert): ${wp.dateien.join(', ')}

${aufgabe}`
}

function pruefPrompt(wp) {
  return `Lies zuerst ${ROLLEN}pruefer.md und befolge es.

Arbeitspaket ${wp.id}: ${wp.titel}
Worktree: ${WT}\\${wp.slug}, Branch ap/${wp.slug}, Basis crunchtime

Abnahmekriterien:
${liste(wp.abnahme)}

Prüfe den Stand im Worktree, führe die Tests selbst aus und entscheide über die Freigabe. Nur bei Freigabe committen.`
}

function integratorPrompt(wp, commit, dev) {
  return `Lies zuerst ${ROLLEN}integrator.md und befolge es.

Arbeitspaket ${wp.id}: ${wp.titel}
Quellbranch: ap/${wp.slug} (Commit ${commit})
Integrationsverzeichnis: ${INT} (Branch crunchtime)
Testseite: ${dev.testseite || '(keine)'}

Roadmap-Text (Paketstatus und Landkarte):
${dev.roadmap}

Weitere Dokumentation:
${dev.doku || '(keine)'}`
}

async function bearbeite(wp) {
  const ende = (status, zusatz) => {
    sperren[wp.id].aufloesen(status)
    log(`${wp.id}: ${status}`)
    return { id: wp.id, status, ...zusatz }
  }
  try {
    for (const d of wp.abhaengig || []) {
      const stand = await sperren[d].p
      if (stand !== 'integriert') return ende('blockiert', { grund: `Abhängigkeit ${d} ist ${stand}` })
    }

    let befunde = null
    let konflikt = null
    // Runden zählen Prüfbefunde und Merge-Konflikte gemeinsam.
    for (let runde = 1; runde <= MAX_RUNDEN; runde++) {
      const dev = await agent(entwicklerPrompt(wp, befunde, konflikt, runde), { label: `dev:${wp.id}#${runde}`, phase: 'Entwickeln', schema: ENTWICKLER_SCHEMA, model: MODELL_ENTWICKLER })
      if (!dev) return ende('fehlgeschlagen', { grund: 'Entwickler-Agent ohne Ergebnis' })
      if (dev.status === 'blockiert') return ende('blockiert', { grund: dev.frage })

      const pruef = await agent(pruefPrompt(wp), { label: `pruef:${wp.id}#${runde}`, phase: 'Prüfen', schema: PRUEFER_SCHEMA, model: MODELL_PRUEFER })
      if (!pruef) return ende('fehlgeschlagen', { grund: 'Prüfer-Agent ohne Ergebnis' })
      if (!pruef.freigabe) {
        if (runde === MAX_RUNDEN) return ende('offen', { grund: 'Befunde nach letzter Runde nicht behoben', befunde: pruef.befunde })
        befunde = pruef.befunde.map(b => `- [${b.schwere}] ${b.datei}: ${b.beschreibung} → ${b.behebung}`).join('\n')
        konflikt = null
        continue
      }

      const int = await integrieren(() => agent(integratorPrompt(wp, pruef.commit, dev), { label: `integr:${wp.id}`, phase: 'Integrieren', schema: INTEGRATOR_SCHEMA, model: MODELL_INTEGRATOR }))
      if (!int) return ende('fehlgeschlagen', { grund: 'Integrations-Agent ohne Ergebnis' })
      if (int.ok) return ende('integriert', { commit: pruef.commit, merge: int.merge })
      if (!int.konflikt) return ende('fehlgeschlagen', { grund: int.notiz })
      if (runde === MAX_RUNDEN) return ende('konflikt', { grund: int.notiz, konfliktdateien: int.konfliktdateien })
      // Konflikt: Der Entwickler übernimmt crunchtime in sein Paket und löst dort, nicht im Integrationsverzeichnis.
      befunde = null
      konflikt = int.konfliktdateien
    }
  } catch (e) {
    return ende('fehlgeschlagen', { grund: String(e) })
  }
}

const ergebnisse = await parallel(args.wps.map(wp => () => bearbeite(wp)))
const gueltig = ergebnisse.filter(Boolean)
if (gueltig.length < args.wps.length) log(`${args.wps.length - gueltig.length} Arbeitspaket(e) ohne Ergebnis`)
return { datum: args.datum, ergebnisse: gueltig }