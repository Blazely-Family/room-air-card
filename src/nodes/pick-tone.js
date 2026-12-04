/**
 * pick-tone: one word that decides the card's colour.
 * In:  facts  ({ fan })
 * Out: "off" | "calm" (on Auto/Sleep or any preset) | "manual" (on a hand-picked speed) | "unavailable"
 */
export function pickTone({ fan }) {
  if (!fan || !fan.available) return "unavailable";
  if (!fan.on) return "off";
  return fan.manual ? "manual" : "calm";
}
