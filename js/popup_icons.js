// Symbole für die Popups der Schutzgebiete (UX9: Namen der Liniensymbole aus js/icon_set.js, keine Emojis mehr). Die Zuordnung erfolgt über Stichwörter im lesbaren Text
// (Tiername bzw. Regeltext); was nicht erkannt wird, bekommt ein neutrales Symbol. Reines Modul (kein DOM, kein Leaflet).

// ---------- Wildlife ----------
// Zuordnung nach dem Wortende eines Namensteils (deutsche Zusammensetzungen: Birkhuhn, Rothirsch, Zwergfledermaus).
// Ein Muster passt nur am Ende eines Wortes (Teile getrennt an Leerzeichen, Bindestrich, Schrägstrich, Klammer).
// Dadurch werden Fehlgriffe vermieden: "Kegelrobbe" ist kein Egel, "Braunkehlchen" keine Unke. "Austernfischer" steht bei
// den Wasservögeln, nicht bei den Fischen. Was nicht erkannt wird, bekommt das neutrale Pfotensymbol (paw).
// Die Reihenfolge zählt: der erste passende Eintrag gewinnt (spezifische Begriffe vor allgemeinen).
var WILDLIFE_ICONS = [
  ['eule|uhu|kauz', 'bird'],
  ['adler|geier|bussard|falke|habicht|sperber|milan|weihe|greifvogel', 'bird'],
  ['huhn|fasan|wachtel', 'bird'],
  ['austernfischer|gans|ente|schwan|taucher|reiher|storch|kranich|möwe|seeschwalbe|säger|löffler|kormoran|pelikan|ibis|dommel', 'bird'],
  ['specht|meise|fink|lerche|drossel|star|rabe|krähe|dohle|kuckuck|ammer|pieper|schmätzer|schwalbe|segler|kleiber|zaunkönig|stelze|sänger|spötter|schwirl|hänfling|gimpel|sperling|häher|taube|rotschwanz|kehlchen|vogel|wiedehopf|ziegenmelker|pirol|würger|läufer|regenpfeifer|kiebitz|bekassine|schnepfe|amsel|zeisig|girlitz|stieglitz|grasmücke|goldhähnchen|trappe|ralle|schnäpper|ortolan|kernbeißer', 'bird'],
  ['kreuzotter|natter|viper|schlange|eidechse|blindschleiche|echse', 'worm'],
  ['schildkröte', 'turtle'],
  ['fischotter', 'paw'],
  ['gams|gämse|steinbock|ziege|mufflon|schaf', 'deer'],
  ['hirsch|reh|rotwild|damwild|elch', 'deer'],
  ['wildschwein|keiler|sau', 'pig'],
  ['braunbär', 'paw'],
  ['wolf', 'dog'],
  ['luchs|wildkatze|katze', 'cat'],
  ['fuchs', 'paw'],
  ['dachs|marder|iltis|wiesel|hermelin', 'paw'],
  ['fledermaus|mausohr|abendsegler|langohr|hufeisennase', 'bat'],
  ['hamster', 'squirrel'],
  ['murmeltier|biber|hörnchen|siebenschläfer|schläfer|haselmaus|bilch|ratte|schermaus|maus', 'squirrel'],
  ['hase|kaninchen', 'rabbit'],
  ['frosch|kröte|unke|molch|salamander|lurch', 'paw'],
  ['robbe', 'paw'],
  ['forelle|saibling|äsche|huchen|koppe|groppe|neunauge|lachs|hecht|barbe|karpfen|elritze|aal|schmerle|bitterling|stichling|barsch|gründling|finte|hasel|nase|schleie|döbel|rotauge|rotfeder|zander|wels|aitel|stör|quappe|trüsche|fisch', 'fish'],
  ['krebs|muschel|schnecke|egel', 'shell'],
  ['falter|widderchen|bläuling|weißling|gelbling|admiral|schwalbenschwanz|spinner|spanner', 'butterfly'],
  ['biene|hummel|wespe|ameise|hornisse', 'bug'],
  ['käfer|libelle|jungfer|heuschrecke|grille|schrecke|anbeterin', 'bug'],
  ['spinne|skorpion', 'spider']
].map(function (r) { return [new RegExp('(?:' + r[0] + ')$', 'i'), r[1]]; });
var WILDLIFE_DEFAULT = 'paw';
// Art laut Datenquelle (Digitize API, Feld type des Schutzguts): Pflanzen und Lebensräume bekommen ein festes Symbol,
// Tiere (FAUNA, oder keine Angabe) eines nach dem Namen.
var ENTITY_TYPE_ICONS = { FLORA: 'leaf', HABITAT: 'mountain' };

export function wildlifeIcon(name, type) {
  if (ENTITY_TYPE_ICONS[type]) return ENTITY_TYPE_ICONS[type];
  var words = String(name || '').split(/[\s\-\/()]+/);
  for (var w = 0; w < words.length; w++) {
    if (!words[w]) continue;
    for (var i = 0; i < WILDLIFE_ICONS.length; i++) {
      if (WILDLIFE_ICONS[i][0].test(words[w])) return WILDLIFE_ICONS[i][1];
    }
  }
  return WILDLIFE_DEFAULT;
}

// ---------- Regeln ----------
// Themensymbol nach dem Gegenstand der Regel (erster Treffer gewinnt) ...
var RULE_ICONS = [
  [/hund/i, 'dog'],
  [/drohne|flugmodell/i, 'drone'],
  [/luftsport|paraglider|gleitschirm|ballon|segelflieger|ultraleicht|drachen/i, 'parachute'],
  [/wassersport|wasserfahrzeug|boot|kanu|kajak|surf|schwimmhilfe/i, 'kayak'],
  [/kraftfahrzeug|fahrzeug(?!.*(kutsch|anhänger))/i, 'car'],
  [/camping|zelt|lagern|biwak|übernacht/i, 'tent'],
  [/feuer|grill/i, 'flame'],
  [/rauchen/i, 'cigarette'],
  [/abfall|müll/i, 'trash-2'],
  [/lärm|musik|tonband|abspielgerät/i, 'volume-2'],
  [/pilz/i, 'mushroom'],
  [/pflanze|blume|kräuter/i, 'leaf'],
  [/bäume|baum|holz/i, 'trees'],
  [/mineral|fossil|stein/i, 'gem'],
  [/reiten|kutsche|bespannt|pferd/i, 'horse'],
  [/rad|bike/i, 'bike'],
  [/ski|snowboard|schnee|rodeln|schlitten|langlauf|schneeschuh/i, 'snowflake'],
  [/klettern/i, 'mountain'],
  [/tauch/i, 'waves'],
  [/baden|schwimm/i, 'swimming'],
  [/angeln|fischen|fischerei/i, 'fish-hook'],
  [/fotografier|film/i, 'camera'],
  [/füttern|tiere/i, 'paw'],
  [/toilette/i, 'toilet'],
  [/betreten|wege|weg\b/i, 'footprints']
];
var RULE_DEFAULT = 'map-pin';

// ... und Art der Regel aus dem Wortlaut: ban = Verbot, limit = eingeschränkt/Pflicht/nicht empfohlen,
// allow = erlaubt, info = sonstiges. Der Text selbst bleibt unverändert; die Art steuert nur die Farbe.
export function ruleInfo(text) {
  var t = String(text || '');
  var kind = 'info';
  if (/nicht empfohlen|empfohlen\b/i.test(t) && !/verboten|untersagt/i.test(t)) kind = 'limit';
  else if (/verboten|untersagt|nicht erlaubt|nicht gestattet/i.test(t)) kind = 'ban';
  else if (/\bnur\b|pflicht|genehmig|erlaubnis|eingeschränkt|bewilligung/i.test(t)) kind = 'limit';
  else if (/erlaubt|gestattet/i.test(t)) kind = 'allow';

  var icon = RULE_DEFAULT;
  for (var i = 0; i < RULE_ICONS.length; i++) {
    if (RULE_ICONS[i][0].test(t)) { icon = RULE_ICONS[i][1]; break; }
  }
  return { icon: icon, kind: kind };
}

// Zeitraum am Ende ("(01.12.–30.04.)") getrennt darstellbar machen, ohne den Text zu verändern.
export function splitSeason(text) {
  var m = /^(.*?)\s*(\(\d{2}\.\d{2}\.–\d{2}\.\d{2}\.\))$/.exec(String(text || ''));
  return m ? { main: m[1], season: m[2] } : { main: String(text || ''), season: '' };
}
