/**
 * styles: all the card's CSS in one place. Colours come from the HA theme
 * (CSS variables), with plain fallbacks; tone classes: off / calm / manual / heat / cool.
 * Out: CSS string
 */
export const STYLES = `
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
