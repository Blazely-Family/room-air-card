/**
 * room-air-card: entry point. Registers the card with Home Assistant and runs the pipeline.
 * The card owns one ha-card and only swaps the inside of it, so theme/card-mod styling sticks.
 * All the real work lives in ./nodes; see ./nodes/pipeline.js for the wiring.
 */
import { buildView, LAYOUTS, ACTIONS, GESTURES } from "./nodes/pipeline.js";
import { STYLES } from "./nodes/styles.js";
import { RoomAirCardEditor } from "./nodes/editor.js";

const VERSION = "0.1.1";

class RoomAirCard extends HTMLElement {
  static getConfigElement() { return document.createElement("room-air-card-editor"); }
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

  set hass(hass) { this._hass = hass; this._render(); }

  getGridOptions() {
    if (this._config?.layout === "compact") return { columns: 6, rows: 1, min_rows: 1 };
    return { columns: this._config?.climate ? 12 : 6, rows: 3, min_rows: 3 };
  }
  getCardSize() { return this._config?.layout === "compact" ? 1 : 3; }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._card) this._build();
    this._view = buildView(this._hass, this._config);
    const layout = LAYOUTS[this._config.layout] || LAYOUTS.full;
    const html = layout(this._view);
    if (html !== this._last) { this._body.innerHTML = html; this._last = html; }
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
}

if (!customElements.get("room-air-card-editor")) customElements.define("room-air-card-editor", RoomAirCardEditor);
if (!customElements.get("room-air-card")) customElements.define("room-air-card", RoomAirCard);

window.customCards = window.customCards || [];
if (!window.customCards.some((c) => c.type === "room-air-card")) {
  window.customCards.push({ type: "room-air-card", name: "Room Air Card", description: "Air purifier controls with an optional heat/cool side, for any brand.", preview: true });
}
console.info(`%c ROOM-AIR-CARD %c ${VERSION} `, "background:#ffb300;color:#000", "");
