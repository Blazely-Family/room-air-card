/**
 * render-climate-side: optional heat/cool block beside the purifier controls.
 * In:  view  ({ facts })
 * Out: HTML string, or "" when no climate entity is set.
 *      Buttons carry data-action="temp" (data-value +1/-1) or data-action="hvac" (data-value mode).
 */
import { esc } from "./escape.js";

const MODE_ICONS = { off: "mdi:power", heat: "mdi:fire", cool: "mdi:snowflake", heat_cool: "mdi:sun-snowflake-variant", auto: "mdi:thermostat-auto", fan_only: "mdi:fan", dry: "mdi:water-percent" };

export function renderClimateSide({ facts }) {
  const c = facts.climate;
  if (!c) return "";
  const target = c.target == null ? "–" : `${c.target} ${esc(c.unit)}`;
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
