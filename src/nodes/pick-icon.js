/**
 * pick-icon: the main icon, so the mode reads at a glance.
 * In:  facts  ({ fan }), config (config.icon overrides when the fan is on)
 * Out: mdi icon name
 */
const PRESET_ICONS = { auto: "mdi:fan-auto", sleep: "mdi:power-sleep" };

export function pickIcon({ fan }, config) {
  if (!fan || !fan.on) return "mdi:fan-off";
  if (fan.preset) return PRESET_ICONS[fan.preset] || config.icon || "mdi:air-purifier";
  if (fan.step >= 1 && fan.step <= 3) return `mdi:fan-speed-${fan.step}`;
  return config.icon || "mdi:air-purifier";
}
