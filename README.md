# Room Air Card

A Home Assistant dashboard card for air purifiers. It shows the purifier's mode, fan speed, an air reading and filter life, and can optionally show heat/cool controls beside them, for all-in-one heater/cooler/purifier units.

It works with any `fan` entity that reports `percentage_step` and `preset_modes`, whatever the brand.

## What it shows

- **Header:** an icon (tap to toggle), the name, and one line of status, e.g. `Auto · PM2.5 7 µg/m³ · 63%`.
  - The icon is calm on Auto/Sleep (any preset) and turns red on a hand-picked speed, so you can see at a glance when someone has overridden Auto.
  - The air reading turns amber at or above `air_high` (default 15 µg/m³, the WHO 24-hour PM2.5 guideline).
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
air_sensor: sensor.bedroom_pm2_5     # optional
air_label: PM2.5                     # optional, defaults from the sensor's device class
air_high: 15                         # optional
filter_sensor: sensor.bedroom_filter_life   # optional, percent remaining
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
   ▼  2. PICKERS  (pick-*.js)      facts          → tone, status words, icon
   │     pick-tone, pick-status, pick-icon
   ▼  3. LAYOUTS  (render-*.js)    view           → HTML
   │     compact = header
   │     full    = header + mode row + speed row + climate side
   ▼  4. ACTIONS  (act-*.js)       button press   → Home Assistant service call
         act-fan, act-climate
```

| file | job |
|---|---|
| `src/room-air-card.js` | the card element: runs the pipeline on each update, routes button presses to ACTIONS |
| `src/nodes/pipeline.js` | wiring only |
| `src/nodes/read-*.js` | turn one entity into plain facts |
| `src/nodes/pick-*.js` | decide colour tone, status words and icon |
| `src/nodes/render-*.js` | draw one part of the card |
| `src/nodes/act-*.js` | what each button does |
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
