// Sonnenstand (RI15f): reine Rechenfunktionen ohne DOM und Netz, eigener Code ohne Bibliothek (Entscheidung E16).
// Verfahren: Näherung niedriger Genauigkeit für die Sonne nach dem Lehrbuch von Meeus, "Astronomical Algorithms", Kapitel 25 und 28
// (mittlere Länge und Anomalie, Mittelpunktsgleichung, scheinbare Länge mit Aberration und Nutation, Zeitgleichung aus Länge minus Rektaszension).
// Erwartete Abweichung: Richtung und Höhe unter 0,05 Grad, Auf- und Untergang etwa eine Minute in den mittleren Breiten.
// Gilt für Jahre rund um 1900 bis 2100. Die Differenz zwischen Erdzeit und Weltzeit (etwa 70 Sekunden) wird vernachlässigt.
// Grundlage für RI15g (Hangbesonnung, js/slope_sun_logic.js; hier der Einfallswinkel auf eine geneigte Fläche) und RI15i (Sonne entlang der Route).
// Alle Winkel der Schnittstelle in Grad. Azimut: 0 = Nord, 90 = Ost, 180 = Süd, 270 = West. Zeit: JavaScript-Date oder Millisekunden (UTC).
// Es wird nur die Geometrie gerechnet: ohne Gelände (Berge am Horizont) und ohne Wetter.

var RAD = Math.PI / 180;
var DAY_MS = 86400000;
var J1970 = 2440587.5, J2000 = 2451545;   // Julianische Tageszahl von 0:00 UT am 1.1.1970 und von 12:00 UT am 1.1.2000
export var SUNRISE_ALTITUDE = -0.833;   // Grad: Sonnenmittelpunkt bei Auf- und Untergang (Radius der Sonne 0,267 und Strahlenbrechung 0,566)

export function validCoord(lat, lon) {
  return typeof lat === 'number' && typeof lon === 'number' && isFinite(lat) && isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
}

function toMs(t) {
  var ms = t instanceof Date ? t.getTime() : t;
  return typeof ms === 'number' && isFinite(ms) ? ms : null;
}

function toDays(ms) { return ms / DAY_MS + J1970 - J2000; }   // Tage seit J2000
function fromDays(d) { return (d + J2000 - J1970) * DAY_MS; }
function norm180(deg) { return ((deg + 180) % 360 + 360) % 360 - 180; }

// Ort der Sonne am Himmel zum Zeitpunkt d (Tage seit J2000): Deklination dec, Rektaszension ra (beide im Bogenmaß),
// Zeitgleichung eot (Grad, scheinbare minus mittlere Sonne; 1 Grad = 4 Minuten) und mittlere Sternzeit gmst (Grad) in Greenwich.
function sunCoords(d) {
  var T = d / 36525;
  var L0 = 280.46646 + 0.98564736 * d;                       // mittlere Länge
  var M = RAD * (357.52911 + 0.98560028 * d);                // mittlere Anomalie
  var C = (1.914602 - 0.004817 * T) * Math.sin(M) + (0.019993 - 0.000101 * T) * Math.sin(2 * M) + 0.000289 * Math.sin(3 * M);
  var omega = RAD * (125.04 - 0.052954 * d);                 // Knoten der Mondbahn (für die Nutation)
  var lambda = RAD * (L0 + C - 0.00569 - 0.00478 * Math.sin(omega));   // scheinbare Länge
  var eps = RAD * (23.43929 - 0.0130042 * T + 0.00256 * Math.cos(omega));   // Schiefe der Ekliptik
  var ra = Math.atan2(Math.cos(eps) * Math.sin(lambda), Math.cos(lambda));
  return {
    dec: Math.asin(Math.sin(eps) * Math.sin(lambda)),
    ra: ra,
    eot: norm180(L0 - 0.0057183 - ra / RAD),
    gmst: 280.46061837 + 360.98564736629 * d
  };
}

// Deklination der Sonne in Grad zum Zeitpunkt t. Null bei ungültiger Zeit.
export function sunDeclination(t) {
  var ms = toMs(t);
  if (ms === null) return null;
  return sunCoords(toDays(ms)).dec / RAD;
}

// Strahlenbrechung in Grad für eine geometrische Höhe h (Grad), Näherung nach Sæmundsson für Normalluft (1010 hPa, 10 °C).
// Unter -1 Grad: 0 (die Näherung gilt nur nahe am Horizont und darüber).
export function refraction(h) {
  if (typeof h !== 'number' || !isFinite(h) || h < -1) return 0;
  return 1.02 / Math.tan(RAD * (h + 10.3 / (h + 5.11))) / 60;
}

// Sonnenstand für Zeit t (Date oder ms), Breite lat und Länge lon (Grad, Ost positiv).
// Ergebnis { azimuth, altitude, apparentAltitude } in Grad; altitude geometrisch, apparentAltitude mit Strahlenbrechung. Null bei ungültiger Eingabe.
export function sunPosition(t, lat, lon) {
  var ms = toMs(t);
  if (ms === null || !validCoord(lat, lon)) return null;
  var c = sunCoords(toDays(ms));
  var phi = RAD * lat;
  var H = RAD * (c.gmst + lon) - c.ra;   // Stundenwinkel
  var alt = Math.asin(Math.sin(phi) * Math.sin(c.dec) + Math.cos(phi) * Math.cos(c.dec) * Math.cos(H));
  var az = Math.atan2(Math.sin(H), Math.cos(H) * Math.sin(phi) - Math.tan(c.dec) * Math.cos(phi)) / RAD + 180;
  az = ((az % 360) + 360) % 360;
  var altDeg = alt / RAD;
  return { azimuth: az, altitude: altDeg, apparentAltitude: altDeg + refraction(altDeg) };
}

// Einfallswinkel der Sonnenstrahlen auf eine geneigte Fläche (RI15g), in Grad: Winkel zwischen der Richtung zur Sonne und der Flächennormalen.
// 0 = Sonne steht senkrecht über der Fläche, 90 = streifender Einfall, über 90 = die Sonne steht hinter der Fläche (Eigenschatten).
// slopeDeg = Neigung der Fläche (0 = waagrecht, 90 = senkrechte Wand), aspectDeg = Azimut, in den die Fläche schaut (Hangrichtung, bergab gesehen;
// 0 = Nord, 90 = Ost), sunAzimuthDeg und sunAltitudeDeg = Sonnenstand aus sunPosition. Gilt für jede Himmelsrichtung, auch auf der Südhalbkugel.
// cos(Einfall) = sin(Höhe) cos(Neigung) + cos(Höhe) sin(Neigung) cos(Sonnenazimut - Hangrichtung). Null, wenn ein Wert keine Zahl ist.
export function incidenceAngle(slopeDeg, aspectDeg, sunAzimuthDeg, sunAltitudeDeg) {
  var v = [slopeDeg, aspectDeg, sunAzimuthDeg, sunAltitudeDeg];
  for (var i = 0; i < 4; i++) if (typeof v[i] !== 'number' || !isFinite(v[i])) return null;
  var s = RAD * slopeDeg, h = RAD * sunAltitudeDeg;
  var c = Math.sin(h) * Math.cos(s) + Math.cos(h) * Math.sin(s) * Math.cos(RAD * (sunAzimuthDeg - aspectDeg));
  return Math.acos(Math.max(-1, Math.min(1, c))) / RAD;
}

// Stundenwinkel (Tage, 1 = voller Umlauf) bei dem die Sonne mit Deklination dec die Höhe h0 (Grad) erreicht.
// Erreicht sie die Höhe nie: { polar: 'polarDay' (immer darüber) | 'polarNight' }, sonst { half }.
function hourAngleFor(phi, dec, h0) {
  var cosH = (Math.sin(RAD * h0) - Math.sin(phi) * Math.sin(dec)) / (Math.cos(phi) * Math.cos(dec));
  if (Math.abs(cosH) <= 1) return { half: Math.acos(cosH) / (2 * Math.PI) };
  // schließt cosH an den Polen (Division durch fast 0) mit ein
  return { polar: Math.sin(phi) * Math.sin(dec) > Math.sin(RAD * h0) ? 'polarDay' : 'polarNight' };
}

// Auf- und Untergang für den Sonnentag, in den t fällt. Ein Sonnentag läuft von Mitternacht zu Mitternacht nach mittlerer Ortszeit
// (Länge lon), er hängt also nicht von der Zeitzone ab; der Mittag liegt in seiner Mitte.
// Ergebnis { state, solarNoon, sunrise, sunset, dayLengthMinutes } mit Zeiten als Date (UTC).
// state: 'normal', 'polarDay' (Sonne geht nicht unter) oder 'polarNight' (Sonne geht nicht auf); dann sind sunrise und sunset null,
// dayLengthMinutes 1440 oder 0. Mit altitude lässt sich ein anderer Höhenwinkel wählen (Standard SUNRISE_ALTITUDE; z. B. -6 für die bürgerliche Dämmerung).
// Null bei ungültiger Eingabe.
export function sunTimes(t, lat, lon, altitude) {
  var ms = toMs(t);
  if (ms === null || !validCoord(lat, lon)) return null;
  var h0 = typeof altitude === 'number' && isFinite(altitude) ? altitude : SUNRISE_ALTITUDE;
  var phi = RAD * lat;
  var k = Math.round(toDays(ms) + lon / 360);   // laufende Nummer des Sonnentags; der mittlere Ortsmittag liegt bei k - lon/360 Tagen seit J2000
  var noon = k - lon / 360;
  for (var i = 0; i < 3; i++) noon = k - lon / 360 - sunCoords(noon).eot / 360;   // scheinbarer Mittag: Zeitgleichung nachführen
  var at = hourAngleFor(phi, sunCoords(noon).dec, h0);
  if (at.polar) {
    var up = at.polar === 'polarDay';
    return { state: at.polar, solarNoon: new Date(fromDays(noon)), sunrise: null, sunset: null, dayLengthMinutes: up ? 1440 : 0 };
  }
  // Die Deklination ändert sich bis zu 0,4 Grad pro Tag: für Aufgang und Untergang mit der Deklination zur jeweiligen Zeit nachrechnen
  var rise = noon - at.half, set = noon + at.half;
  for (var j = 0; j < 3; j++) {
    var hr = hourAngleFor(phi, sunCoords(rise).dec, h0), hs = hourAngleFor(phi, sunCoords(set).dec, h0);
    if (hr.half !== undefined) rise = noon - hr.half;
    if (hs.half !== undefined) set = noon + hs.half;
  }
  return {
    state: 'normal', solarNoon: new Date(fromDays(noon)),
    sunrise: new Date(fromDays(rise)), sunset: new Date(fromDays(set)),
    dayLengthMinutes: (set - rise) * 1440
  };
}
