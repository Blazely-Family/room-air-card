/**
 * read-filter: optional filter-life percentage, shown after the air reading.
 * In:  hass, config  (uses config.filter_sensor)
 * Out: { percent } or null
 */
export function readFilter(hass, config) {
  if (!config.filter_sensor) return null;
  const st = hass.states[config.filter_sensor];
  const percent = st ? Number(st.state) : NaN;
  return Number.isNaN(percent) ? null : { percent };
}
