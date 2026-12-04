/**
 * act-fan: what each purifier button does, as Home Assistant service calls.
 * In:  hass, facts, value (from the button's data-value)
 * Out: a callService promise. One handler per data-action name.
 */
export const fanActions = {
  toggle: (hass, { fan }) => hass.callService("fan", "toggle", { entity_id: fan.id }),
  off: (hass, { fan }) => hass.callService("fan", "turn_off", { entity_id: fan.id }),
  preset: (hass, { fan }, value) => hass.callService("fan", "set_preset_mode", { entity_id: fan.id, preset_mode: value }),
  speed: (hass, { fan }, value) =>
    hass.callService("fan", "set_percentage", { entity_id: fan.id, percentage: Math.min(100, Math.round(Number(value) * fan.stepPct)) }),
};
