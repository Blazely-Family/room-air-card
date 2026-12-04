/**
 * pick-air-band: one coloured word for the air, on the US EPA AQI scale.
 * In:  facts  ({ fan, air: list from read-air })
 * Out: { word, band, readings: [{ label, value, band }] } or null. word is e.g. "Air good". null when the purifier is off or unavailable (its sensor
 *      doesn't refresh then, so we show nothing rather than a stale reading) or there are no readings.
 * The worst band across PM2.5 and PM10 wins. Breakpoints are the EPA's 24-hour AQI
 * breakpoints (2024 PM2.5 update), upper bound of each band, in µg/m³.
 */
const BANDS = ["good", "moderate", "sensitive", "unhealthy", "very-unhealthy", "hazardous"];
const WORDS = { good: "Air good", moderate: "Air moderate", sensitive: "Air sensitive", unhealthy: "Air unhealthy", "very-unhealthy": "Air very unhealthy", hazardous: "Air hazardous" };
// "sensitive" is short for the EPA's "unhealthy for sensitive groups".
const BREAKPOINTS = {
  pm25: [9.0, 35.4, 55.4, 125.4, 225.4],
  pm10: [54, 154, 254, 354, 424],
};

const bandFor = (kind, value) => {
  const limits = BREAKPOINTS[kind];
  const i = limits.findIndex((upper) => value <= upper);
  return i === -1 ? BANDS.length - 1 : i;
};

export function pickAirBand({ fan, air }) {
  if (!fan || !fan.available || !fan.on) return null;
  const scored = (air || []).filter((r) => BREAKPOINTS[r.kind]);
  if (!scored.length) return null;
  const readings = scored.map((r) => ({ label: r.label, value: r.value, band: BANDS[bandFor(r.kind, r.value)] }));
  const band = BANDS[Math.max(...readings.map((r) => BANDS.indexOf(r.band)))];
  return { word: WORDS[band], band, readings };
}
