/**
 * render-mode-pill: the one control row. Off, each preset (e.g. Auto, Sleep), then each speed.
 * In:  view  ({ facts, tone })
 * Out: HTML string. Exactly one segment is lit: Off when off, the preset when on a preset,
 *      the speed when on a hand-picked speed. Buttons carry data-action="off",
 *      data-action="preset" + data-value, or data-action="speed" + data-value (1..steps).
 */
import { esc } from "./escape.js";

const PRESET_LOOK = { auto: { text: "Auto" }, sleep: { icon: "mdi:power-sleep" } };

const segment = (active, cls, action, value, label, inner) =>
  `<button class="${active ? `active ${cls}` : ""}" data-action="${action}"${value !== null ? ` data-value="${esc(value)}"` : ""} aria-label="${esc(label)}">${inner}</button>`;

const iconOrText = ({ icon, text }, fallback) =>
  icon ? `<ha-icon icon="${icon}"></ha-icon>` : `<span>${esc(text || fallback)}</span>`;

export function renderModePill({ facts, tone }) {
  const { fan } = facts;
  if (!fan) return "";
  const parts = [segment(!fan.on, "off", "off", null, "Off", `<ha-icon icon="mdi:power"></ha-icon>`)];
  for (const p of fan.presets) {
    const look = PRESET_LOOK[p] || { text: p.charAt(0).toUpperCase() + p.slice(1) };
    parts.push(segment(fan.on && fan.preset === p, tone, "preset", p, p, iconOrText(look, p)));
  }
  for (let i = 1; i <= (fan.steps || 0); i++) {
    parts.push(segment(fan.on && fan.manual && fan.step === i, tone, "speed", i, `Speed ${i}`, `<span>${i}</span>`));
  }
  return `<div class="row pill">${parts.join("")}</div>`;
}
