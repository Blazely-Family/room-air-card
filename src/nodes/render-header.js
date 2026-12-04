/**
 * render-header: icon + name + one line of words under it.
 * In:  view ({ facts, tone, status, icon, airBand }), detail (true on the full card)
 * Out: HTML string. The icon carries data-action="toggle".
 * Compact line: "Auto · Good", the word coloured by its EPA band.
 * Full line:    "Auto · PM2.5 5 · PM10 5", the actual numbers, each coloured by its own band.
 * While the purifier is off there is no air band, so the line is just "Off" (no stale readings).
 * A due filter adds an amber filter icon at the end (the full card also shows its %).
 */
import { esc } from "./escape.js";

const word = (text, cls = "") => `<span class="${cls}">${esc(text)}</span>`;
const filterIcon = `<ha-icon class="due" icon="mdi:air-filter" title="Filter due"></ha-icon>`;

export function renderHeader({ facts, tone, status, icon, airBand }, detail = false) {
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
        <div class="secondary">${bits.join('<span class="sep">·</span>')}${detail ? "" : tail}</div>
      </div>
    </div>`;
}
