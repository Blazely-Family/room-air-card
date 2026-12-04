/**
 * pipeline: the wiring. Lists which node runs at each stage; no logic of its own.
 *   1. READERS  hass + config      -> facts   (each reader fills one key)
 *   2. PICKERS  facts + config     -> view    (tone, status words, icon, air word)
 *   3. LAYOUTS  view               -> HTML    (by layout name)
 *   4. ACTIONS  data-action name   -> service call   (buttons)
 *   5. GESTURES tap / hold / double tap on the card body -> HA's standard actions
 * To add a feature, add a node file and list it here.
 */
import { readFan } from "./read-fan.js";
import { readClimate } from "./read-climate.js";
import { readAir } from "./read-air.js";
import { readFilter } from "./read-filter.js";
import { pickTone } from "./pick-tone.js";
import { pickStatus } from "./pick-status.js";
import { pickIcon } from "./pick-icon.js";
import { pickAirWord } from "./pick-air-word.js";
import { renderHeader } from "./render-header.js";
import { renderSpeedRow } from "./render-speed-row.js";
import { renderModeRow } from "./render-mode-row.js";
import { renderClimateSide } from "./render-climate-side.js";
import { fanActions } from "./act-fan.js";
import { climateActions } from "./act-climate.js";
import { detectGesture } from "./detect-gesture.js";
import { runCardAction } from "./act-card.js";

export const READERS = { fan: readFan, climate: readClimate, air: readAir, filter: readFilter };

export const PICKERS = { tone: pickTone, status: pickStatus, icon: pickIcon, airWord: pickAirWord };

export const LAYOUTS = {
  compact: (view) => `<div class="layout compact">${renderHeader(view)}</div>`,
  full: (view) => `
    <div class="layout full ${view.facts.climate ? "with-climate" : ""}">
      <div class="purifier">${renderHeader(view, true)}${renderSpeedRow(view)}${renderModeRow(view)}</div>
      ${renderClimateSide(view)}
    </div>`,
};

export const ACTIONS = { ...fanActions, ...climateActions };

export const GESTURES = { detect: detectGesture, run: runCardAction };

/** Runs stages 1-2. In: hass, config. Out: view = { facts, tone, status, icon, airWord }. */
export function buildView(hass, config) {
  const facts = {};
  for (const [key, read] of Object.entries(READERS)) facts[key] = read(hass, config);
  const view = { facts };
  for (const [key, pick] of Object.entries(PICKERS)) view[key] = pick(facts, config);
  return view;
}
