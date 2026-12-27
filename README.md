# No Checkpoints, Grandpa

**Play online (GitHub Pages):** https://georgieslab.github.io/No-Checkpoint-GrandPa/

A private 2D dimension-hopping **precision platformer**. **MEDIUM mode is the default** across all 30 levels (with **2 safe mid-level Checkpoints per level**, generous jumps/dashes, forgiving portal magnet snapping, slower hazards & a `6.0s` Echo delay), plus a one-key **`[H]` toggle for HARD (Classic)** mode (zero checkpoints, tighter timing). Instant respawn (`< 0.5s`), escalating earpiece panic from your grandson, and side-by-side rivalry records between **Georgie** and **René**.

## Quick Start

Double-click `play.bat` on Windows, or run from a clean checkout:

```bash
npm install
npm run dev
```

*(In Windows PowerShell with script execution disabled, use `npm.cmd install` and `npm.cmd run dev`.)*

### Verification & Build Scripts

- `npm run typecheck` — Strict TypeScript check (`tsc --noEmit`).
- `npm run verify` — Runs the deterministic 60Hz multi-level physics & sightline audit (`scripts/verify-levels.ts`) across all **30 levels (Worlds 1–5 + Home)** (validates geometry, `gravityZones`, `sizeZones`, sheer-wall reachability `<= 2 tiles`, 100% portal panel sightlines, momentum launches, inverted ceiling launches, vertical catapults, dash-out-of-portal moves, spike-wall vaults, inverted-gravity mirror kinematics, Mini kinematics & spiked micro-vent clearance, resize safety, echo determinism, `DIM-30: HOME` zero-hazard guarantee, and 75–100s clean-run pacing).
- `npm run build` — Typechecks and builds the production bundle into `dist/`.
- `npm run package:win` — Generates the Dr. Grandpa pixel icon (`build-assets/icon.ico`), builds `dist/`, and packages the standalone Windows desktop app into `release/No Checkpoints Grandpa-win32-x64/No Checkpoints Grandpa.exe`.
- `npm run desktop:dev` — Builds `dist/` and launches the game in Electron.
- `npm run preview` — Serves the production build locally.

## Standalone Windows `.exe` Game

Play with **no browser, no Node, and no `localhost` required**:

- Double-click `release/No Checkpoints Grandpa-win32-x64/No Checkpoints Grandpa.exe`
- Press **`F11`** or **`Alt+Enter`** to toggle fullscreen (`Esc` returns to Level Select / Profile Select inside the game).
- To share with René, zip the entire `release/No Checkpoints Grandpa-win32-x64` folder and send it — Georgie & René saves live in the app's local storage automatically.
- To rebuild after edits, run `npm.cmd run package:win`.

---

## World 1: Portal Basics (`DIM-01` – `DIM-06`)

| # | Dimension | Signature Challenge |
| :--- | :--- | :--- |
| 01 | `DIM-01: SUB-BASEMENT ZETA` | Gap portals, overhead momentum launches, downward dash-out-of-portal |
| 02 | `DIM-02: COOLANT SPILLWAY` | Floor-to-floor vertical catapults (`UP → UP`) & alternating saws |
| 03 | `DIM-03: RICOCHET GALLERY` | Long sightline snipes & reverse-direction (`LEFT`) dash-out-of-portal |
| 04 | `DIM-04: CENTRIFUGE WALK` | Multi-Crawler stomp chains & high-speed saw corridors |
| 05 | `DIM-05: CAPACITOR FOUNDRY` | 8-way diagonal dashes & Mach launch → `UP-RIGHT` spike-wall vault |
| 06 | `DIM-06: RIFT TERMINUS` | Full-verb World 1 graduation gauntlet |

## World 2: TIME — Echo Clone (`DIM-07` – `DIM-12`)

Every World 2 level activates `ruleTwist: 'ECHO_CLONE'`: a lethal **Hot-Coral Paradox Echo Clone** **waits until your first move/action**, then bursts from spawn **`3.60s` (`216 ticks`) behind you** (with a forgiving `10×16` core hitbox) and deterministically replays your exact inputs and private ghost portals. On Attempt 2+, your previous run also races alongside you as a non-lethal faint cyan memory ghost.

| # | Dimension | Signature Challenge |
| :--- | :--- | :--- |
| 07 | `DIM-07: CHRONO VESTIBULE` | First Paradox chase & switchback portal crossover |
| 08 | `DIM-08: PARADOX LOOP` | Figure-8 vertical catapult & reverse (`LEFT`) dash-out-of-portal |
| 09 | `DIM-09: DÉJÀ VU DUCT` | Anti-camp saw ducts & rapid portal leapfrog |
| 10 | `DIM-10: CLOCKWORK SHAFT` | Twin `UP → UP` catapults & escapement pendulum saws |
| 11 | `DIM-11: SPLIT-SECOND FOUNDRY` | Mach launch → `UP-RIGHT` spike-wall vault under Paradox chase |
| 12 | `DIM-12: CAUSALITY BREACH` | World 2 finale chaining every portal, dash & echo challenge |

## World 3: GRAVITY — Inversion (`DIM-13` – `DIM-18`)

Every World 3 level activates `ruleTwist: 'GRAVITY_FLIP'`: directional non-coral **Anti-Gravity Fields** (`-1` amethyst/cyan `▲`, `+1` teal/gold `▼`) flip Grandpa flush onto ceilings and back to floors without reversing horizontal controls. Includes upside-down `'DOWN' → 'RIGHT'` ceiling launches and **inverted ceiling Rift Crawlers** you stomp from *below*.

| # | Dimension | Signature Challenge |
| :--- | :--- | :--- |
| 13 | `DIM-13: INVERSION BAY` | First `-1` ceiling flip, upside-down launch & inverted crawler |
| 14 | `DIM-14: CEILING CATWALK` | Floor-to-ceiling gravity slaloms & twin vertical catapults |
| 15 | `DIM-15: ZERO-G SPILLWAY` | Ceiling saw sprint & reverse `LEFT` dash into anti-grav lift |
| 16 | `DIM-16: POLARITY TURBINE` | 4 crawlers (2 floor, 2 ceiling), dual-track saws & ceiling launch |
| 17 | `DIM-17: MAG-BOOT FOUNDRY` | Mag-boot steps & Mach launch → `UP-RIGHT` spike-wall vault |
| 18 | `DIM-18: EVENT HORIZON` | World 3 finale teasing World 4: SIZE |

## World 4: SIZE — Atomic Mini (`DIM-19` – `DIM-24`)

Every World 4 level activates `ruleTwist: 'MINI_SIZE'`: non-coral **Shrinker Gates** (`MINI`, solar-amber fill & gold frame with inward-pinching chevrons) shrink Grandpa to `0.56x` scale (`10×14` hitbox, faster run/jump/dash) to slip through **1-tile spiked Micro-Vents** and under **low horizontal laser limbos**, and **Expander Gates** (`NORMAL`, ice-cyan fill & frame with outward chevrons) safely restore full size (`16×26`) with feet-anchored wall-safe clearance.

| # | Dimension | Signature Challenge |
| :--- | :--- | :--- |
| 19 | `DIM-19: ATOMIC SHRINKWAY` | First Shrinker Gate, 1-tile spiked Micro-Vent & low laser limbo |
| 20 | `DIM-20: MICRO-VENT MATRIX` | Micro-Vent opener into twin `UP → UP` vertical catapults |
| 21 | `DIM-21: NEEDLE-EYE GALLERY` | Laser limbo & reverse (`LEFT`) dash-out-of-portal |
| 22 | `DIM-22: PISTON CRUSHER DUCT` | Micro-Vent crawl into high-speed saw & Crawler runs |
| 23 | `DIM-23: QUANTUM POCKET FOUNDRY` | Shrink/grow sprint into Mach launch → `UP-RIGHT` spike-wall vault |
| 24 | `DIM-24: SUB-ATOMIC HORIZON` | World 4 finale teasing World 5: CHAOS |

## World 5: CHAOS Combos & Quiet Home (`DIM-25` – `DIM-30`)

World 5 mixes **TIME (Echo)**, **GRAVITY**, and **SIZE** twists (with Echo clones faithfully flipping gravity and shrinking through size gates), ending at **`DIM-30: HOME`** — peaceful, quiet, zero twist, zero hazards.

| # | Dimension | Signature Challenge |
| :--- | :--- | :--- |
| 25 | `DIM-25: PARADOX INVERSION` | `TIME + GRAVITY` — Echo chases you across inverted ceilings |
| 26 | `DIM-26: MICRO-PARADOX` | `TIME + SIZE` — Tiny Paradox Echo chases you through Micro-Vents |
| 27 | `DIM-27: WEIGHTLESS MICRO-VENT` | `GRAVITY + SIZE` — Micro-Vent into upside-down launch & ceiling crawlers |
| 28 | `DIM-28: QUANTUM CONVERGENCE` | `TIME + GRAVITY + SIZE` — Triple twist reverse `LEFT` dash & lift |
| 29 | `DIM-29: SINGULARITY GAUNTLET` | Full Chaos Finale before heading home |
| 30 | `DIM-30: HOME` | Final epilogue: **no twist, quiet, zero hazards, zero enemies** |

---

## Controls

| Input | Action |
| :--- | :--- |
| `A` / `D` or `Left` / `Right` | Run |
| `Space` / `W` / `Up` | Jump (hold for variable height; coyote time ~100ms, jump buffer ~117ms) |
| `Mouse` | Aim portal gun (dual turquoise / neon lime reticle) |
| `Left Click` | Place **Portal A** (turquoise) on riveted portal panels |
| `Right Click` | Place **Portal B** (neon lime) on riveted portal panels (context menu disabled) |
| `Shift` or `Middle Mouse` | 8-way air-dash (1 charge, recharges on landing) |
| `M` | Toggle procedural synth audio & SFX |
| `H` | Toggle difficulty: **MEDIUM (default, 2 checkpoints)** / **HARD (classic)** |
| `R` | Instant restart (at active checkpoint in Medium, or level start in Hard) |
| `Q` / `E` | Switch between Worlds 1–5 on Level Select |
| `Esc` | Back to Level Select / Profile Select |
| `F11` / `Alt+Enter` | Toggle fullscreen (Windows `.exe` desktop app) |

*(Hot coral-red `#ff3b5c` is strictly reserved for lethal hazards and the death flash.)*

---

## Profiles & Per-Level Rivalry Records

Stored locally in `localStorage` under `no_checkpoints_grandpa_profiles_v1` (no backend, no accounts, no analytics):

- **Georgie** / **René** — single-player rivalry across all 30 dimensions (5 worlds).
- Per level: **Best Time**, **Fewest Deaths in a Clear**, **Optional Crystal (Amethyst-Gold, Yes/No)**, and **Dimension Deaths**.
- Legacy Milestone 1 saves automatically migrate into `DIM-01: SUB-BASEMENT ZETA`.

---

## Custom Branding Assets

- Drop `icon.png` / `icon.svg` / `icon.ico` (or `favicon.*`) into `public/` to override the default pixel favicon.
- Drop `logo.png` / `logo.svg` / `logo.webp` into `public/` to render it untouched on Profile Select.

---

## Level Data Format (`src/types/level.ts`)

All 30 dimensions across Worlds 1–5 plug into this single typed `LevelData` schema without rewriting the core engine (see [index.ts](src/levels/index.ts) and [validator.ts](src/levels/validator.ts)):

- **Core metadata**: `id`, `dimensionName`, `widthTiles`, `heightTiles`, `playerSpawn`, `exit`, `crystal`, `signs`.
- **Geometry & mechanics**: `platforms`, `portalPanels` (position, length `>= 2`, orientation `UP`/`DOWN`/`LEFT`/`RIGHT`), `hazards` (`spikes`, `saw`, `laser`), `enemies` (optional `inverted?: boolean` for ceiling crawlers).
- **World twist fields**:
  - `ruleTwist`: `'NONE' | 'ECHO_CLONE' | 'GRAVITY_FLIP' | 'MINI_SIZE' | 'CHAOS'`
  - `gravityZones?: GravityZoneDef[]` (directional `-1 | 1` anti-gravity volumes)
  - `sizeZones?: SizeZoneDef[]` & `startSize?: 'NORMAL' | 'MINI'` (shrinker/expander gates)
  - `enableEcho?: boolean` (toggles the `3.6s` Paradox Echo inside `CHAOS` levels)
  - `quietHome?: boolean` (marks `DIM-30: HOME` as quiet, hazard-free epilogue)
- **Validator (`src/levels/validator.ts`)**: checks bounds, non-overlapping spawn/exit/crystal, `>= 2` unobstructed portal panels, valid `gravityZones`, and `>= 2`-tile headroom for every `NORMAL` expander zone.
