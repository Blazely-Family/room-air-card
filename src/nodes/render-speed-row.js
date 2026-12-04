/**
 * render-speed-row: one button per fan speed step (1..steps).
 * In:  view  ({ facts, tone })
 * Out: HTML string, or "" when the fan has no speed steps. Buttons carry data-action="speed".
 */
export function renderSpeedRow({ facts, tone }) {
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
