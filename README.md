# Neon Ball Runner

![Neon Ball Runner concept artwork](assets/cover.svg)

A lightweight endless-runner arcade game inspired by the Chrome Dino genre. Jump over neon barriers, survive as the pace increases, and beat your personal best.

**Status:** Functional browser-game MVP; public deployment not yet verified.

## Features
- Keyboard, mouse and touch controls
- Fixed-timestep game physics and circle/rectangle collision detection
- Progressive difficulty with a capped speed and spaced obstacles
- Local high-score persistence (standard mode only)
- Clearly labelled practice mode, pause/resume and automatic pause when the tab is hidden
- Responsive neon arcade interface with no external dependencies

## Run locally

Clone this repository and open `index.html` in a modern browser, or serve it locally:

```sh
python -m http.server 8000
```

Open http://localhost:8000. No API key, backend, or package installation is needed.

## Controls

| Input | Action |
| --- | --- |
| Space / Up arrow | Start or jump |
| Tap arena / Jump button | Start or jump |
| P / Escape / Pause button | Pause or resume |
| Practice checkbox | Disable collision failures for the next run |

## Architecture

- `index.html`: accessible game UI and controls
- `style.css`: responsive arcade styling
- `engine.js`: pure game state, gravity, obstacle generation, scoring and collision logic
- `script.js`: canvas rendering, input events, animation loop and local storage
- `tests/engine.test.js`: deterministic engine regression tests
- `assets/cover.svg`: original vector concept artwork for project listings

## Tests

With Node.js 18 or later:

```sh
node --test tests/engine.test.js
```

Browser/device testing is recommended before publishing. The best score is stored locally, not shared across devices.

## Deployment

Host the repository root on any static hosting service. A public demo URL will be added after verification.

## Roadmap

- Sound effects with mute control
- Additional themes and obstacle patterns
- Browser-level regression tests
