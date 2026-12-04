/**
 * render-header: icon + name + one line of words under it.
 * In:  view ({ facts, tone, status, icon, airBand })
 * Out: HTML string. The icon carries data-action="toggle".
 * Line: "Auto · Air good", the air words coloured by EPA band.
 * While the purifier is off there is no air band, so the line is just "Off" (no stale readings).
 * A due filter adds an amber filter icon at the end of the line.
 */
import { esc } from "./escape.js";

const word = (text, cls = "") => `<span class="${cls}">${esc(text)}</span>`;
const filterIcon = `<ha-icon class="due" icon="mdi:air-filter" title="Filter due"></ha-icon>`;

export function renderHeader({ facts, tone, status, icon, airBand }) {
  const { fan, filter } = facts;
  const bits = [word(status)];
  if (airBand) bits.push(word(airBand.word, `band ${airBand.band}`));
  const tail = filter && filter.due ? filterIcon : "";
  return `
    <div class="header">
      <button class="icon ${tone}" data-action="toggle" aria-label="Toggle"><ha-icon icon="${esc(icon)}"></ha-icon></button>
      <div class="text">
        <div class="name">${esc(fan ? fan.name : "")}</div>
        <div class="secondary">${bits.join('<span class="sep">·</span>')}${tail}</div>
      </div>
    </div>`;
}
