// src/nodes/read-fan.js
function readFan(hass, config) {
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
    manual: on && !preset
  };
}

// src/nodes/read-climate.js
function readClimate(hass, config) {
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
    unit: hass.config?.unit_system?.temperature || "\xB0C",
    min: a.min_temp ?? 7,
    max: a.max_temp ?? 35,
    stepSize: a.target_temp_step || 0.5
  };
}

// src/nodes/read-air.js
var LABELS = { pm1: "PM1", pm25: "PM2.5", pm10: "PM10", aqi: "AQI" };
function readAir(hass, config) {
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
      unit: st.attributes.unit_of_measurement || ""
    });
  }
  return readings;
}

// src/nodes/read-filter.js
function readFilter(hass, config) {
  if (!config.filter_sensor) return null;
  const st = hass.states[config.filter_sensor];
  const percent = st ? Number(st.state) : NaN;
  if (Number.isNaN(percent)) return null;
  return { percent, due: percent <= (config.filter_due ?? 10) };
}

// src/nodes/pick-tone.js
function pickTone({ fan }) {
  if (!fan || !fan.available) return "unavailable";
  if (!fan.on) return "off";
  return fan.manual ? "manual" : "calm";
}

// src/nodes/pick-status.js
var titleCase = (s) => s.charAt(0).toUpperCase() + s.slice(1);
function pickStatus({ fan }) {
  if (!fan || !fan.available) return "Unavailable";
  if (!fan.on) return "Off";
  if (fan.preset) return titleCase(fan.preset);
  return fan.step ? `Speed ${fan.step}` : "On";
}

// src/nodes/pick-icon.js
var PRESET_ICONS = { auto: "mdi:fan-auto", sleep: "mdi:sleep" };
function pickIcon({ fan }, config) {
  if (!fan || !fan.on) return "mdi:fan-off";
  if (fan.preset) return PRESET_ICONS[fan.preset] || config.icon || "mdi:air-purifier";
  if (fan.step >= 1 && fan.step <= 3) return `mdi:fan-speed-${fan.step}`;
  return config.icon || "mdi:air-purifier";
}

// src/nodes/pick-air-band.js
var BANDS = ["good", "moderate", "sensitive", "unhealthy", "very-unhealthy", "hazardous"];
var WORDS = { good: "Good", moderate: "Moderate", sensitive: "Sensitive", unhealthy: "Unhealthy", "very-unhealthy": "Very unhealthy", hazardous: "Hazardous" };
var BREAKPOINTS = {
  pm25: [9, 35.4, 55.4, 125.4, 225.4],
  pm10: [54, 154, 254, 354, 424]
};
var bandFor = (kind, value) => {
  const limits = BREAKPOINTS[kind];
  const i = limits.findIndex((upper) => value <= upper);
  return i === -1 ? BANDS.length - 1 : i;
};
function pickAirBand({ fan, air }) {
  if (!fan || !fan.available || !fan.on) return null;
  const scored = (air || []).filter((r) => BREAKPOINTS[r.kind]);
  if (!scored.length) return null;
  const readings = scored.map((r) => ({ label: r.label, value: r.value, band: BANDS[bandFor(r.kind, r.value)] }));
  const band = BANDS[Math.max(...readings.map((r) => BANDS.indexOf(r.band)))];
  return { word: WORDS[band], band, readings };
}

// src/nodes/escape.js
function esc(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

// src/nodes/render-header.js
var word = (text, cls = "") => `<span class="${cls}">${esc(text)}</span>`;
var filterIcon = `<ha-icon class="due" icon="mdi:air-filter" title="Filter due"></ha-icon>`;
function renderHeader({ facts, tone, status, icon, airBand }, detail = false) {
  const { fan, filter } = facts;
  const bits = [word(status)];
  if (airBand) {
    if (detail) for (const r of airBand.readings) bits.push(word(`${r.label} ${r.value}`, `band ${r.band}`));
    else bits.push(word(airBand.word, `band ${airBand.band}`));
  }
  if (detail && filter) bits.push(word(`Filter ${filter.percent}%`, filter.due ? "due" : ""));
  const tail = filter && filter.due ? filterIcon : "";
  return `
    <div class="header">
      <button class="icon ${tone}" data-action="toggle" aria-label="Toggle"><ha-icon icon="${esc(icon)}"></ha-icon></button>
      <div class="text">
        <div class="name">${esc(fan ? fan.name : "")}</div>
        <div class="secondary">${bits.join('<span class="sep">\xB7</span>')}${detail ? "" : tail}</div>
      </div>
    </div>`;
}

// src/nodes/render-speed-row.js
function renderSpeedRow({ facts, tone }) {
  const { fan } = facts;
  if (!fan || !fan.steps) return "";
  const buttons = [];
  for (let i = 1; i <= fan.steps; i++) {
    const active = fan.manual && fan.step === i;
    const icon = i <= 3 ? `mdi:fan-speed-${i}` : "mdi:fan";
    buttons.push(`<button class="${active ? `active ${tone}` : ""}" data-action="speed" data-value="${i}" aria-label="Speed ${i}"><ha-icon icon="${icon}"></ha-icon></button>`);
  }
  return `<div class="row">${buttons.join("")}</div>`;
}

// src/nodes/render-mode-row.js
var PRESET_ICONS2 = { auto: "mdi:fan-auto", sleep: "mdi:sleep" };
function renderModeRow({ facts, tone }) {
  const { fan } = facts;
  if (!fan) return "";
  const off = `<button class="${!fan.on ? "active off" : ""}" data-action="off" aria-label="Off"><ha-icon icon="mdi:power"></ha-icon></button>`;
  const presets = fan.presets.map((p) => {
    const active = fan.on && fan.preset === p;
    const icon = PRESET_ICONS2[p] || "mdi:fan";
    return `<button class="${active ? `active ${tone}` : ""}" data-action="preset" data-value="${esc(p)}" aria-label="${esc(p)}"><ha-icon icon="${icon}"></ha-icon></button>`;
  });
  return `<div class="row">${off}${presets.join("")}</div>`;
}

// src/nodes/render-climate-side.js
var MODE_ICONS = { off: "mdi:power", heat: "mdi:fire", cool: "mdi:snowflake", heat_cool: "mdi:sun-snowflake-variant", auto: "mdi:thermostat-auto", fan_only: "mdi:fan", dry: "mdi:water-percent" };
function renderClimateSide({ facts }) {
  const c = facts.climate;
  if (!c) return "";
  const target = c.target == null ? "\u2013" : `${c.target} ${esc(c.unit)}`;
  const current = c.current == null ? "" : `<div class="secondary"><ha-icon icon="mdi:thermometer"></ha-icon>${esc(c.current)} ${esc(c.unit)}</div>`;
  const modes = c.modes.map((m) => {
    const active = c.mode === m;
    return `<button class="${active ? `active ${m === "off" ? "off" : m}` : ""}" data-action="hvac" data-value="${esc(m)}" aria-label="${esc(m)}"><ha-icon icon="${MODE_ICONS[m] || "mdi:thermostat"}"></ha-icon></button>`;
  });
  return `
    <div class="climate">
      ${current || '<div class="secondary">&nbsp;</div>'}
      <div class="row target">
        <button data-action="temp" data-value="-1" aria-label="Lower"><ha-icon icon="mdi:minus"></ha-icon></button>
        <span class="value">${target}</span>
        <button data-action="temp" data-value="1" aria-label="Raise"><ha-icon icon="mdi:plus"></ha-icon></button>
      </div>
      <div class="row">${modes.join("")}</div>
    </div>`;
}

// src/nodes/act-fan.js
var fanActions = {
  toggle: (hass, { fan }) => hass.callService("fan", "toggle", { entity_id: fan.id }),
  off: (hass, { fan }) => hass.callService("fan", "turn_off", { entity_id: fan.id }),
  preset: (hass, { fan }, value) => hass.callService("fan", "set_preset_mode", { entity_id: fan.id, preset_mode: value }),
  speed: (hass, { fan }, value) => hass.callService("fan", "set_percentage", { entity_id: fan.id, percentage: Math.min(100, Math.round(Number(value) * fan.stepPct)) })
};

// src/nodes/act-climate.js
var climateActions = {
  hvac: (hass, { climate }, value) => hass.callService("climate", "set_hvac_mode", { entity_id: climate.id, hvac_mode: value }),
  temp: (hass, { climate }, value) => {
    if (climate.target == null) return void 0;
    const next = Math.min(climate.max, Math.max(climate.min, climate.target + Number(value) * climate.stepSize));
    return hass.callService("climate", "set_temperature", { entity_id: climate.id, temperature: next });
  }
};

// src/nodes/detect-gesture.js
var HOLD_MS = 500;
var DOUBLE_MS = 250;
function detectGesture(element, onGesture) {
  let holdTimer = null;
  let held = false;
  let tapTimer = null;
  element.addEventListener("pointerdown", (e) => {
    if (e.target.closest("[data-action]")) return;
    held = false;
    holdTimer = setTimeout(() => {
      held = true;
      onGesture("hold");
    }, HOLD_MS);
  });
  const cancelHold = () => {
    clearTimeout(holdTimer);
    holdTimer = null;
  };
  element.addEventListener("pointercancel", cancelHold);
  element.addEventListener("pointerleave", cancelHold);
  element.addEventListener("pointerup", (e) => {
    if (e.target.closest("[data-action]")) return;
    cancelHold();
    if (held) return;
    if (tapTimer) {
      clearTimeout(tapTimer);
      tapTimer = null;
      onGesture("double_tap");
    } else {
      tapTimer = setTimeout(() => {
        tapTimer = null;
        onGesture("tap");
      }, DOUBLE_MS);
    }
  });
}

// src/nodes/act-card.js
var DEFAULT_ACTIONS = {
  tap_action: { action: "toggle" },
  hold_action: { action: "none" },
  double_tap_action: { action: "more-info" }
};
function runCardAction(element, config, gesture) {
  const actionConfig = {
    entity: config.fan,
    tap_action: config.tap_action || DEFAULT_ACTIONS.tap_action,
    hold_action: config.hold_action || DEFAULT_ACTIONS.hold_action,
    double_tap_action: config.double_tap_action || DEFAULT_ACTIONS.double_tap_action
  };
  element.dispatchEvent(new CustomEvent("hass-action", {
    detail: { config: actionConfig, action: gesture },
    bubbles: true,
    composed: true
  }));
}

// src/nodes/pipeline.js
var READERS = { fan: readFan, climate: readClimate, air: readAir, filter: readFilter };
var PICKERS = { tone: pickTone, status: pickStatus, icon: pickIcon, airBand: pickAirBand };
var LAYOUTS = {
  compact: (view) => `<div class="layout compact">${renderHeader(view)}</div>`,
  full: (view) => `
    <div class="layout full ${view.facts.climate ? "with-climate" : ""}">
      <div class="purifier">${renderHeader(view, true)}${renderSpeedRow(view)}${renderModeRow(view)}</div>
      ${renderClimateSide(view)}
    </div>`
};
var ACTIONS = { ...fanActions, ...climateActions };
var GESTURES = { detect: detectGesture, run: runCardAction };
function buildView(hass, config) {
  const facts = {};
  for (const [key, read] of Object.entries(READERS)) facts[key] = read(hass, config);
  const view = { facts };
  for (const [key, pick] of Object.entries(PICKERS)) view[key] = pick(facts, config);
  return view;
}

// src/nodes/styles.js
var STYLES = `
  :host {
    --rac-calm: var(--state-fan-on-color, var(--state-active-color, #ffb300));
    --rac-manual: var(--red-color, #f44336);
    --rac-off: var(--state-inactive-color, var(--disabled-color, #9e9e9e));
    --rac-heat: var(--state-climate-heat-color, var(--deep-orange-color, #ff7043));
    --rac-cool: var(--state-climate-cool-color, var(--blue-color, #2196f3));
    --rac-row-bg: color-mix(in srgb, var(--primary-text-color) 6%, transparent);
    --rac-row-height: var(--feature-height, 42px);
    --rac-radius: var(--feature-border-radius, 12px);
  }
  ha-card { height: 100%; box-sizing: border-box; padding: 10px; overflow: hidden; }
  .layout { height: 100%; display: flex; gap: 10px; }
  .layout.compact { align-items: center; }
  .purifier, .climate { flex: 1; display: flex; flex-direction: column; gap: 8px; min-width: 0; justify-content: space-between; }
  .climate { flex: 0 0 38%; padding-left: 10px; border-left: 1px solid var(--divider-color, rgba(127,127,127,.2)); }
  .header { display: flex; align-items: center; gap: 10px; min-width: 0; }
  .text { min-width: 0; }
  .name { font-weight: 500; font-size: 14px; line-height: 20px; color: var(--primary-text-color); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
  .secondary { font-size: 12px; line-height: 16px; color: var(--secondary-text-color); display: flex; align-items: center; gap: 4px; white-space: nowrap; overflow: hidden; }
  .secondary > span { display: inline-flex; align-items: center; }
  .secondary .sep { opacity: .6; }
  .secondary .due { color: var(--warning-color, #ff9800); }
  .secondary ha-icon.due { --mdc-icon-size: 16px; margin-left: 6px; display: inline-flex; }
  .band.good { color: var(--green-color, #4caf50); }
  .band.moderate { color: var(--yellow-color, #ffeb3b); }
  .band.sensitive { color: var(--orange-color, #ff9800); }
  .band.unhealthy { color: var(--red-color, #f44336); }
  .band.very-unhealthy { color: var(--purple-color, #9c27b0); }
  .band.hazardous { color: #7e0023; }
  button { all: unset; cursor: pointer; display: flex; align-items: center; justify-content: center; -webkit-tap-highlight-color: transparent; }
  button.icon { width: 36px; height: 36px; flex: none; border-radius: 50%; --mdc-icon-size: 22px; }
  .row { display: flex; height: var(--rac-row-height); border-radius: var(--rac-radius); background: var(--rac-row-bg); overflow: hidden; }
  .row button { flex: 1; height: 100%; color: var(--secondary-text-color); --mdc-icon-size: 20px; }
  .row.target { align-items: center; }
  .row.target .value { flex: 1.4; text-align: center; font-size: 15px; color: var(--primary-text-color); }
  .off      { --rac-tone: var(--rac-off); }
  .calm     { --rac-tone: var(--rac-calm); }
  .manual   { --rac-tone: var(--rac-manual); }
  .heat     { --rac-tone: var(--rac-heat); }
  .cool, .heat_cool, .auto { --rac-tone: var(--rac-cool); }
  .unavailable { --rac-tone: var(--rac-off); opacity: .5; }
  button.icon { color: var(--rac-tone); background: color-mix(in srgb, var(--rac-tone) 20%, transparent); }
  .row button.active { color: var(--rac-tone); background: color-mix(in srgb, var(--rac-tone) 25%, transparent); }
`;

// src/nodes/editor.js
var SCHEMA = [
  { name: "fan", required: true, selector: { entity: { domain: "fan" } } },
  { name: "name", selector: { text: {} } },
  { name: "layout", selector: { select: { mode: "dropdown", options: [{ value: "full", label: "Full (speed + mode rows)" }, { value: "compact", label: "Compact (one row)" }] } } },
  { name: "air_sensors", selector: { entity: { domain: "sensor", multiple: true } } },
  { name: "filter_sensor", selector: { entity: { domain: "sensor" } } },
  { name: "filter_due", selector: { number: { min: 0, max: 100, mode: "box", unit_of_measurement: "%" } } },
  { name: "climate", selector: { entity: { domain: "climate" } } },
  { name: "tap_action", selector: { ui_action: {} } },
  { name: "hold_action", selector: { ui_action: {} } },
  { name: "double_tap_action", selector: { ui_action: {} } },
  { name: "climate_modes", selector: { select: { multiple: true, options: ["off", "heat", "cool", "heat_cool", "auto", "fan_only", "dry"] } } }
];
var LABELS2 = {
  fan: "Purifier (fan entity)",
  name: "Name (optional)",
  layout: "Layout",
  air_sensors: "Air sensors, e.g. PM2.5 and PM10 (optional)",
  filter_sensor: "Filter life left % sensor (optional)",
  filter_due: "Filter due at or below (default 10%)",
  climate: "Heat/cool (climate entity, optional)",
  tap_action: "Tap (default: toggle)",
  hold_action: "Hold (default: nothing)",
  double_tap_action: "Double tap (default: more info)",
  climate_modes: "Heat/cool buttons to show (blank = all)"
};
var RoomAirCardEditor = class extends HTMLElement {
  setConfig(config) {
    this._config = config;
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    this._render();
  }
  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this._form = document.createElement("ha-form");
      this._form.computeLabel = (s) => LABELS2[s.name] || s.name;
      this._form.addEventListener("value-changed", (e) => this.dispatchEvent(new CustomEvent("config-changed", { detail: { config: e.detail.value }, bubbles: true, composed: true })));
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = SCHEMA;
    this._form.data = this._config;
  }
};

// src/room-air-card.js
var VERSION = "0.1.1";
var RoomAirCard = class extends HTMLElement {
  static getConfigElement() {
    return document.createElement("room-air-card-editor");
  }
  static getStubConfig(hass) {
    const fan = Object.keys(hass.states).find((id) => id.startsWith("fan.")) || "";
    return { fan, layout: "full" };
  }
  setConfig(config) {
    if (!config || !config.fan) throw new Error("Pick a fan entity");
    this._config = { layout: "full", ...config };
    this._last = "";
    this._render();
  }
  set hass(hass) {
    this._hass = hass;
    this._render();
  }
  getGridOptions() {
    if (this._config?.layout === "compact") return { columns: 6, rows: 1, min_rows: 1 };
    return { columns: this._config?.climate ? 12 : 6, rows: 3, min_rows: 3 };
  }
  getCardSize() {
    return this._config?.layout === "compact" ? 1 : 3;
  }
  _render() {
    if (!this._hass || !this._config) return;
    if (!this._card) this._build();
    this._view = buildView(this._hass, this._config);
    const layout = LAYOUTS[this._config.layout] || LAYOUTS.full;
    const html = layout(this._view);
    if (html !== this._last) {
      this._body.innerHTML = html;
      this._last = html;
    }
  }
  _build() {
    const root = this.attachShadow({ mode: "open" });
    root.innerHTML = `<style>${STYLES}</style><ha-card><div class="body"></div></ha-card>`;
    this._card = root.querySelector("ha-card");
    this._body = root.querySelector(".body");
    this._body.style.height = "100%";
    this._card.addEventListener("click", (e) => this._onClick(e));
    GESTURES.detect(this._card, (gesture) => GESTURES.run(this, this._config, gesture));
  }
  _onClick(e) {
    const btn = e.target.closest("[data-action]");
    if (!btn || !this._view?.facts.fan) return;
    e.stopPropagation();
    const run = ACTIONS[btn.dataset.action];
    if (run) run(this._hass, this._view.facts, btn.dataset.value);
  }
};
if (!customElements.get("room-air-card-editor")) customElements.define("room-air-card-editor", RoomAirCardEditor);
if (!customElements.get("room-air-card")) customElements.define("room-air-card", RoomAirCard);
window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "room-air-card")) {
  window.customCards.push({ type: "room-air-card", name: "Room Air Card", description: "Air purifier controls with an optional heat/cool side, for any brand.", preview: true });
}
console.info(`%c ROOM-AIR-CARD %c ${VERSION} `, "background:#ffb300;color:#000", "");
