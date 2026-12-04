/**
 * act-climate: what each heat/cool button does, as Home Assistant service calls.
 * In:  hass, facts, value (from the button's data-value)
 * Out: a callService promise, or undefined when there is nothing to do.
 */
export const climateActions = {
  hvac: (hass, { climate }, value) => hass.callService("climate", "set_hvac_mode", { entity_id: climate.id, hvac_mode: value }),
  temp: (hass, { climate }, value) => {
    if (climate.target == null) return undefined;
    const next = Math.min(climate.max, Math.max(climate.min, climate.target + Number(value) * climate.stepSize));
    return hass.callService("climate", "set_temperature", { entity_id: climate.id, temperature: next });
  },
};
