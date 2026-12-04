/**
 * pick-air-word: one short phrase for the air, for the compact card.
 * In:  facts  ({ air: list from read-air })
 * Out: { text, high } — "Air good", or "<label> high" naming the first reading over its limit;
 *      null when there are no readings.
 */
export function pickAirWord({ air }) {
  if (!air || !air.length) return null;
  const over = air.find((r) => r.high);
  return over ? { text: `${over.label} high`, high: true } : { text: "Air good", high: false };
}
