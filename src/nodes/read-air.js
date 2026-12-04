/**
 * read-air: the air readings for this room (e.g. PM2.5 and PM10).
 * In:  hass, config  (uses config.air_sensors, a list; config.air_sensor, one, still works)
 * Out: list of { label, value, unit, limit, high }; empty when none set or none are numbers.
 * Limits are the WHO 24-hour guidelines, picked by the sensor's device class:
 * PM2.5 15 µg/m³, PM10 45 µg/m³. Other sensors have no limit and are never "high".
 */
const LABELS = { pm1: "PM1", pm25: "PM2.5", pm10: "PM10", aqi: "AQI" };
const WHO_24H_LIMITS = { pm25: 15, pm10: 45 };

export function readAir(hass, config) {
  const ids = config.air_sensors || (config.air_sensor ? [config.air_sensor] : []);
  const readings = [];
  for (const id of ids) {
    const st = hass.states[id];
    const value = st ? Number(st.state) : NaN;
    if (!st || Number.isNaN(value)) continue;
    const dc = st.attributes.device_class;
    const limit = WHO_24H_LIMITS[dc] ?? null;
    readings.push({
      label: LABELS[dc] || st.attributes.friendly_name || id,
      value,
      unit: st.attributes.unit_of_measurement || "",
      limit,
      high: limit !== null && value > limit,
    });
  }
  return readings;
}
