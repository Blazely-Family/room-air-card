/**
 * read-fan: turns a fan entity's state into the plain facts the card draws.
 * In:  hass, config  (uses config.fan)
 * Out: { id, name, available, on, preset, presets, steps, step, manual } or null
 * Works for any fan that reports percentage / percentage_step / preset_modes.
 */
export function readFan(hass, config) {
  const st = hass.states[config.fan];
  if (!st) return null;
  const a = st.attributes;
  const stepPct = Number(a.percentage_step) || 0;
  const steps = stepPct > 0 ? Math.round(100 / stepPct) : 0;
  const on = st.state === "on";
  const preset = a.preset_mode || null;
  const step = on && steps ? Math.round((Number(a.percentage) || 0) / stepPct) : 0;
  return {
    id: config.fan,
    name: config.name || a.friendly_name || config.fan,
    available: st.state !== "unavailable" && st.state !== "unknown",
    on,
    preset,
    presets: Array.isArray(a.preset_modes) ? a.preset_modes : [],
    steps,
    stepPct,
    step,
    manual: on && !preset,
  };
}
