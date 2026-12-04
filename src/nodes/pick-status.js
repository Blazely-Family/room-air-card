/**
 * pick-status: the short words under the name, e.g. "Auto", "Speed 2", "Off".
 * In:  facts  ({ fan })
 * Out: string
 */
const titleCase = (s) => s.charAt(0).toUpperCase() + s.slice(1);

export function pickStatus({ fan }) {
  if (!fan || !fan.available) return "Unavailable";
  if (!fan.on) return "Off";
  if (fan.preset) return titleCase(fan.preset);
  return fan.step ? `Speed ${fan.step}` : "On";
}
