# Room Air Card

A Home Assistant dashboard card for air purifiers. It shows the purifier's mode, fan speed, an air reading and filter life, and can optionally show heat/cool controls beside them, for all-in-one heater/cooler/purifier units.

It works with any `fan` entity that reports `percentage_step` and `preset_modes`, whatever the brand.

## What it shows

- **Header:** an icon (tap to toggle), the name, and one line of words under it.
  - Compact: `Auto · Air good`. It says e.g. `PM2.5 high` instead when a reading is over the WHO 24-hour guideline (PM2.5 15 µg/m³, PM10 45 µg/m³), and adds `Filter due` only when the filter is due.
  - Full: the actual numbers, e.g. `Auto · PM2.5 5 · PM10 5 · Filter 63%`.
  - Anything over its limit, or a due filter, shows in the theme's warning colour.
  - The icon is calm on Auto/Sleep (any preset) and turns red on a hand-picked speed, so you can see at a glance when someone has overridden Auto.
- **Gestures:** like the tile card. Tap toggles, hold does nothing, double tap opens more-info. Each can be changed with `tap_action`, `hold_action` and `double_tap_action`.
- **Mode row:** Off, then each preset the fan offers (e.g. Auto, Sleep).
- **Speed row:** one button per speed step.
- **Heat/cool side (optional):** current temperature, target with − / +, and mode buttons.

Two layouts:

| layout | grid size | shows |
|---|---|---|
| `full` (default) | 6 × 3 (12 × 3 with heat/cool) | header, mode row, speed row, heat/cool side |
| `compact` | 6 × 1 | header only |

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
air_sensors:                         # optional; labels and limits come from device class
  - sensor.bedroom_pm2_5
  - sensor.bedroom_pm10
filter_sensor: sensor.bedroom_filter_life   # optional, percent left (0 = replace)
filter_due: 10                       # optional, default 10
double_tap_action:                   # optional, standard HA actions
  action: more-info
climate: climate.bedroom_heater      # optional heat/cool side
climate_modes: [off, heat, cool]     # optional, blank = all the entity offers
```

All entity ids above are examples.

## How the code is laid out

The card is a small pipeline of single-job files ("nodes"). Each file starts with a comment saying what it does, what it takes in and what it gives back. `src/nodes/pipeline.js` is the wiring: it lists which node runs at each stage and holds no logic of its own.

```
hass + config
   │
   ▼  1. READERS  (read-*.js)      entity states  → plain facts
   │     read-fan, read-climate, read-air, read-filter
   ▼  2. PICKERS  (pick-*.js)      facts          → tone, status words, icon, air word
   │     pick-tone, pick-status, pick-icon, pick-air-word
   ▼  3. LAYOUTS  (render-*.js)    view           → HTML
   │     compact = header
   │     full    = header + mode row + speed row + climate side
   ▼  4. ACTIONS  (act-*.js)       button press   → Home Assistant service call
   │     act-fan, act-climate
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
