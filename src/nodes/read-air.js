/**
 * read-air: the air readings for this room (e.g. PM2.5 and PM10).
 * In:  hass, config  (uses config.air_sensors, a list; config.air_sensor, one, still works)
 * Out: list of { kind, label, value, unit }; empty when none set or none are numbers.
 *      kind is the sensor's device class (e.g. "pm25", "pm10").
 */
const LABELS = { pm1: "PM1", pm25: "PM2.5", pm10: "PM10", aqi: "AQI" };

export function readAir(hass, config) {
  const ids = config.air_sensors || (config.air_sensor ? [config.air_sensor] : []);
  const readings = [];
  for (const id of ids) {
    const st = hass.states[id];
    const value = st ? Number(st.state) : NaN;
    if (!st || Number.isNaN(value)) continue;
    const dc = st.attributes.device_class;
    readings.push({
      kind: dc || "",
      label: LABELS[dc] || st.attributes.friendly_name || id,
      value,
      unit: st.attributes.unit_of_measurement || "",
    });
  }
  return readings;
}
