/**
 * render-header: icon + name + one line of status, air reading and filter.
 * In:  view  ({ facts, tone, status, icon })
 * Out: HTML string. The icon carries data-action="toggle".
 */
import { esc } from "./escape.js";

export function renderHeader({ facts, tone, status, icon }) {
  const { fan, air, filter } = facts;
  const bits = [`<span>${esc(status)}</span>`];
  if (air) {
    const label = air.label ? `${esc(air.label)} ` : "";
    bits.push(`<span class="air ${air.high ? "high" : ""}"><ha-icon icon="mdi:blur"></ha-icon>${label}${esc(air.value)} ${esc(air.unit)}</span>`);
  }
  if (filter) bits.push(`<span><ha-icon icon="mdi:air-filter"></ha-icon>${esc(filter.percent)}%</span>`);
  return `
    <div class="header">
      <button class="icon ${tone}" data-action="toggle" aria-label="Toggle"><ha-icon icon="${esc(icon)}"></ha-icon></button>
      <div class="text">
        <div class="name">${esc(fan ? fan.name : "")}</div>
        <div class="secondary">${bits.join('<span class="sep">·</span>')}</div>
      </div>
    </div>`;
}
