/**
 * render-header: icon + name + one line of words under it.
 * In:  view ({ facts, tone, status, icon, airWord }), detail (true on the full card)
 * Out: HTML string. The icon carries data-action="toggle".
 * Compact line: "Auto · Air good", plus "Filter due" only when the filter is due.
 * Full line:    "Auto · PM2.5 5 · PM10 5 · Filter 63%" (the actual numbers).
 * Anything over its limit, or a due filter, is shown in the warning colour.
 */
import { esc } from "./escape.js";

const part = (text, warn) => `<span class="${warn ? "warn" : ""}">${esc(text)}</span>`;

export function renderHeader({ facts, tone, status, icon, airWord }, detail = false) {
  const { fan, air, filter } = facts;
  const bits = [part(status, false)];
  if (detail) {
    for (const r of air) bits.push(part(`${r.label} ${r.value}`, r.high));
    if (filter) bits.push(part(`Filter ${filter.percent}%`, filter.due));
  } else {
    if (airWord) bits.push(part(airWord.text, airWord.high));
    if (filter && filter.due) bits.push(part("Filter due", true));
  }
  return `
    <div class="header">
      <button class="icon ${tone}" data-action="toggle" aria-label="Toggle"><ha-icon icon="${esc(icon)}"></ha-icon></button>
      <div class="text">
        <div class="name">${esc(fan ? fan.name : "")}</div>
        <div class="secondary">${bits.join('<span class="sep">·</span>')}</div>
      </div>
    </div>`;
}
