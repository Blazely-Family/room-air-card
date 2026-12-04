/**
 * read-filter: optional filter life left, as a percentage (0 = replace now).
 * In:  hass, config  (uses config.filter_sensor, config.filter_due, default 10)
 * Out: { percent, due } or null. "due" is true at or below config.filter_due.
 */
export function readFilter(hass, config) {
  if (!config.filter_sensor) return null;
  const st = hass.states[config.filter_sensor];
  const percent = st ? Number(st.state) : NaN;
  if (Number.isNaN(percent)) return null;
  return { percent, due: percent <= (config.filter_due ?? 10) };
}
