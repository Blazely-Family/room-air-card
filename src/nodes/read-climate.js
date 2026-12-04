/**
 * read-climate: optional heat/cool side. Plain facts from a climate entity.
 * In:  hass, config  (uses config.climate, config.climate_modes)
 * Out: { id, mode, modes, target, current, unit, min, max, stepSize } or null when not configured
 */
export function readClimate(hass, config) {
  if (!config.climate) return null;
  const st = hass.states[config.climate];
  if (!st) return null;
  const a = st.attributes;
  const all = Array.isArray(a.hvac_modes) ? a.hvac_modes : [];
  const wanted = Array.isArray(config.climate_modes) && config.climate_modes.length ? config.climate_modes : all;
  return {
    id: config.climate,
    available: st.state !== "unavailable" && st.state !== "unknown",
    mode: st.state,
    modes: wanted.filter((m) => all.includes(m)),
    target: a.temperature ?? null,
    current: a.current_temperature ?? null,
    unit: hass.config?.unit_system?.temperature || "°C",
    min: a.min_temp ?? 7,
    max: a.max_temp ?? 35,
    stepSize: a.target_temp_step || 0.5,
  };
}
