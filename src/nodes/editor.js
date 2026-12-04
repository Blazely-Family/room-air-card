/**
 * editor: the visual editor (entity pickers) shown when adding or editing the card.
 * In:  config from HA      Out: "config-changed" events with the new config
 */
const SCHEMA = [
  { name: "fan", required: true, selector: { entity: { domain: "fan" } } },
  { name: "name", selector: { text: {} } },
  { name: "layout", selector: { select: { mode: "dropdown", options: [{ value: "full", label: "Full (speed + mode rows)" }, { value: "compact", label: "Compact (one row)" }] } } },
  { name: "air_sensor", selector: { entity: { domain: "sensor" } } },
  { name: "air_label", selector: { text: {} } },
  { name: "air_high", selector: { number: { min: 0, max: 500, mode: "box" } } },
  { name: "filter_sensor", selector: { entity: { domain: "sensor" } } },
  { name: "climate", selector: { entity: { domain: "climate" } } },
  { name: "tap_action", selector: { ui_action: {} } },
  { name: "hold_action", selector: { ui_action: {} } },
  { name: "double_tap_action", selector: { ui_action: {} } },
  { name: "climate_modes", selector: { select: { multiple: true, options: ["off", "heat", "cool", "heat_cool", "auto", "fan_only", "dry"] } } },
];

const LABELS = {
  fan: "Purifier (fan entity)",
  name: "Name (optional)",
  layout: "Layout",
  air_sensor: "Air sensor, e.g. PM2.5 (optional)",
  air_label: "Air label (optional, defaults from sensor type)",
  air_high: "Air reading turns amber at (default 15)",
  filter_sensor: "Filter life % sensor (optional)",
  climate: "Heat/cool (climate entity, optional)",
  tap_action: "Tap (default: toggle)",
  hold_action: "Hold (default: nothing)",
  double_tap_action: "Double tap (default: more info)",
  climate_modes: "Heat/cool buttons to show (blank = all)",
};

export class RoomAirCardEditor extends HTMLElement {
  setConfig(config) { this._config = config; this._render(); }
  set hass(hass) { this._hass = hass; this._render(); }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => LABELS[s.name] || s.name;
      this._form.addEventListener("value-changed", (e) =>
        this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: e.detail.value }, bubbles: true, composed: true })));
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = SCHEMA;
    this._form.data = this._config;
  }
}
