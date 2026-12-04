/**
 * render-mode-row: Off plus each preset the fan offers (e.g. Auto, Sleep).
 * In:  view  ({ facts, tone })
 * Out: HTML string. Buttons carry data-action="off" or data-action="preset" + data-value.
 */
import { esc } from "./escape.js";

const PRESET_ICONS = { auto: "mdi:fan-auto", sleep: "mdi:sleep" };

export function renderModeRow({ facts, tone }) {
  const { fan } = facts;
  if (!fan) return "";
  const off = `<button class="${!fan.on ? "active off" : ""}" data-action="off" aria-label="Off"><ha-icon icon="mdi:power"></ha-icon></button>`;
  const presets = fan.presets.map((p) => {
    const active = fan.on && fan.preset === p;
    const icon = PRESET_ICONS[p] || "mdi:fan";
    return `<button class="${active ? `active ${tone}` : ""}" data-action="preset" data-value="${esc(p)}" aria-label="${esc(p)}"><ha-icon icon="${icon}"></ha-icon></button>`;
  });
  return `<div class="row">${off}${presets.join("")}</div>`;
}
