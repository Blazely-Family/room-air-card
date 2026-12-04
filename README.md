# Room Air Card

A Home Assistant dashboard card for air purifiers. It shows what the purifier is doing and how clean the air is, with one row of controls.

It works with any `fan` entity that reports `percentage_step` and `preset_modes`, whatever the brand.

## What it shows

- **Header:** an icon (tap to toggle), the name, and one line of words, e.g. `Auto · Air good`.
  - The air words follow the US EPA AQI bands (good, moderate, sensitive, unhealthy, very unhealthy, hazardous), coloured green to maroon, from the worst of your PM2.5 / PM10 sensors.
  - While the purifier is off the line just says `Off`: many purifiers stop sampling in standby, so the card doesn't show a stale reading.
  - An amber filter icon appears when filter life is at or below `filter_due` (default 10%).
  - The icon is amber on a preset (Auto, Sleep) and red on a hand-picked speed, so you can see when someone has overridden Auto.
- **Mode pill:** Off · each preset (e.g. Auto, Sleep) · each speed. Exactly one is lit.
- **Gestures:** like the tile card. Tap toggles, hold does nothing, double tap opens more-info. Change them with `tap_action`, `hold_action` and `double_tap_action`.

Two layouts:

| layout | grid size | shows |
|---|---|---|
| `full` (default) | 6 × 2 | header + mode pill |
| `compact` | 6 × 1 | header only; double tap for the controls |

## Install

HACS: add this repository as a custom repository (type **Dashboard**), install, then reload the browser.

Manual: copy `dist/room-air-card.js` to `/config/www/` and add it as a dashboard resource (`/local/room-air-card.js`, JavaScript module).

## Configure

The card has a visual editor. In YAML:

```yaml
type: custom:room-air-card
fan: fan.bedroom_purifier            # required
name: Bedroom                        # optional
layout: full                         # full | compact
air_sensors:                         # optional; labels and bands come from device class
  - sensor.bedroom_pm2_5
  - sensor.bedroom_pm10
filter_sensor: sensor.bedroom_filter_life   # optional, percent left (0 = replace)
filter_due: 10                       # optional, default 10
double_tap_action:                   # optional, standard HA actions
  action: more-info
```

All entity ids above are examples.

## How the code is laid out

The card is a small pipeline of single-job files ("nodes"). Each file starts with a comment saying what it does, what it takes in and what it gives back. `src/nodes/pipeline.js` is the wiring: it lists which node runs at each stage and holds no logic of its own.

```
hass + config
   │
   ▼  1. READERS  (read-*.js)      entity states  → plain facts
   │     read-fan, read-air, read-filter
   ▼  2. PICKERS  (pick-*.js)      facts          → tone, status words, icon, air band
   │     pick-tone, pick-status, pick-icon, pick-air-band
   ▼  3. LAYOUTS  (render-*.js)    view           → HTML
   │     full    = header + mode pill
   │     compact = header
   ▼  4. ACTIONS  (act-*.js)       button press   → Home Assistant service call
   │     act-fan
   ▼  5. GESTURES (detect-gesture, act-card)  tap / hold / double tap → HA's standard actions
```

| file | job |
|---|---|
| `src/room-air-card.js` | the card element: runs the pipeline on each update, routes button presses to ACTIONS |
| `src/nodes/pipeline.js` | wiring only |
| `src/nodes/read-*.js` | turn one entity into plain facts |
| `src/nodes/pick-*.js` | decide colour tone, status words and icon |
| `src/nodes/render-*.js` | draw one part of the card |
| `src/nodes/act-*.js` | what each button does; act-card runs tap / hold / double tap |
| `src/nodes/detect-gesture.js` | tells a tap from a hold or a double tap |
| `src/nodes/styles.js` | all CSS, using theme variables |
| `src/nodes/editor.js` | the visual editor |
| `src/nodes/escape.js` | makes text safe for HTML |

To add a feature, add a node file and list it in `pipeline.js`. Buttons use `data-action` names that match a key in ACTIONS.

## Build

```
npm install
npm run build
```

This bundles `src/` into the single file `dist/room-air-card.js` that Home Assistant loads.

## Licence

MIT
