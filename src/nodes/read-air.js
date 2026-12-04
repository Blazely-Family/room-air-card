/**
 * read-air: the one air reading shown under the name (usually PM2.5).
 * In:  hass, config  (uses config.air_sensor, config.air_label, config.air_high)
 * Out: { value, unit, label, high } or null when not configured / not a number
 * "high" is true at or above config.air_high (default 15, the WHO 24-hour PM2.5 guideline).
 */
const DEVICE_CLASS_LABELS = { pm1: "PM1", pm25: "PM2.5", pm10: "PM10", aqi: "AQI" };

export function readAir(hass, config) {
  if (!config.air_sensor) return null;
  const st = hass.states[config.air_sensor];
  const value = st ? Number(st.state) : NaN;
  if (!st || Number.isNaN(value)) return null;
  const a = st.attributes;
  const threshold = config.air_high ?? 15;
  return {
    value,
    unit: a.unit_of_measurement || "",
    label: config.air_label || DEVICE_CLASS_LABELS[a.device_class] || "",
    high: value >= threshold,
  };
}
