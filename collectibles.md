# Collectibles + real-map flight + debrief

Planning doc. Nothing in here is implemented yet. Ordered so each phase is
shippable and testable on its own.

## Goals

1. Sky collectibles in the real flight loop.
2. The launcher stops being the anchor of the flight scene: Jonathan flies over
   an actual world map, and **where he lands decides where he wakes up**
   (left of the launcher -> hub, right -> sleigh area, etc.).
3. A post-flight debrief modal with run stats and records.
4. (Later) Birds as a stamina resource instead of / alongside fuel.

## Where things are today

- **Collectibles** exist only in prototypes:
  - `tools/make_collectibles.py` -> `sprites/collectibles/*.png`
    (paper-card/hymn/plane/kite, pudding, bird-robin/owl/goose/turkey,
    4-frame animations, plus `_sheet.png`).
  - `collectibles-prototype.html` (free 2D movement) and
    `flight-collectibles-prototype.html` (constant climb, game-like steering).
- **Flight** (`update()` in `index.html`):
  - `santa.x` is fixed at launch; steering only accumulates `cameraX`, which
    scrolls the background.
  - `cameraY = max(0, 250 - santa.y)` pins Jonathan at screen y ~250 and
    scrolls the world down.
  - `drawFlight()` draws the launcher translated by `cameraY` only - it does
    not move horizontally with `cameraX`.
  - `finish()` always fades to `enterHub()`, regardless of where he lands.
- **World pieces already have their own offsets:** hub `HUB_OX/HUB_K/HUB_OY`,
  sleigh area `SLEIGH_OX`, focus view `launcherTransform()`.
- **HUD** is the bottom console (`#hud`) with altitude, fuel and launch boost,
  shown in flight and while mounted on the launcher.
- **Shop/upgrade modal** already exists as a right-hand drawer
  (`#upgrade-modal`), reusable styling for the debrief.

## Target model (the important idea)

One **world coordinate space** (call it world px) shared by every scene, with
a simple map:

```
 ...hub...        [launcher]        ...sleigh area...
 <-------------------- worldX -------------------->
```

- Each scene is a *location* with a world span and a local draw offset:
  - `hub`: a span left of the launcher
  - `launcher`: the machine itself
  - `sleigh`: a span right of the launcher
- Flight tracks Jonathan in world space: `worldX = launchWorldX + cameraX`
  (we already have `cameraX`; we just never use it for anything except
  clouds).
- The camera follows him, and the launcher/hub/sleigh are drawn as **fixed
  world objects** at their world positions (both axes), not glued to the
  screen.
- On landing, `worldX` resolves to a location, and we enter that scene with
  the player placed at the matching local x.

This is the "stop moving the launcher with Jonathan" change: the launcher is a
place on the map, and Jonathan leaves it and comes back to a place near it.

## Phase 0 - groundwork (small)

- [ ] Add a `COLLECTIBLES` data table in `index.html`:
      `{ id, kind: 'paper'|'pudding'|'bird', label, frames, stamina, weight }`.
- [ ] Add the 36 collectible PNGs to `preloadAssets` (they follow the existing
      image preload path).
- [ ] Load frames into one `collectibleImages[type][frame]` registry.
- [ ] Decide sprite draw scale for the 720x440 canvas (prototype used 1.25 at
      720x440; verify it reads at game size).
- [ ] Add a `collectStats` object reset at launch:
      `{ paper, pudding, birds: {}, maxAltitude, boost, seconds }`.
- Acceptance: page loads with the assets, no behaviour change, console clean.

## Phase 1 - collectibles in the real flight loop (medium)

Keep the current flight physics untouched.

- [ ] Add `spawnCollectible()` and an `items` array; tick them in `update()`:
      - spawn above Jonathan, x offset left/right of `santa.x` (90-340 px),
      - constant upward-relative drift + own fall speed + sway,
      - despawn off screen.
- [ ] Spawn cadence + weights (55% paper / 30% bird / 15% pudding to start).
- [ ] Pickup on proximity to `santa` (reuse the prototype's radius, scaled).
- [ ] Draw them in `drawFlight()` before `drawSanta()`.
- [ ] HUD: add `PAPER nn` and `PUDDING nn` to the console; keep launch boost.
- [ ] Feed `collectStats` so the debrief has data later.
- Acceptance: collectibles appear, can be picked up by flying into them,
  counts increment, flight feel is unchanged.

## Phase 2 - world map, flight across it, landing resolution (large, riskiest)

This is the architectural change. Do it behind small steps.

- [ ] Define a `WORLD` config near `GRID`/`HUB_K`:
      `{ originX, hubSpan, launcherX, sleighSpan }` in world px (use hub
      canvas pixels as the base unit).
- [ ] Give each location a `worldLeft/worldRight` and a `toScreen(worldX)`
      offset:
      - hub: existing `HUB_OX` becomes an offset inside its span
      - launcher: `launcherTransform().offsetX`
      - sleigh: `SLEIGH_OX`
- [ ] In flight, track `worldX = launchWorldX + cameraX`; clamp `cameraX` to
      the map edges (or let him fly off and wrap later).
- [ ] Draw the launcher at its world position: replace
      `ctx.translate(0, cameraY)` with
      `ctx.translate(launcherScreenX, cameraY)` so it scrolls horizontally
      too.
- [ ] Draw neighbouring location hints as he passes them (e.g. hub shop roof
      far left, sleigh far right) - optional but makes "flying across the
      map" legible.
- [ ] `finish()` resolves `worldX`:
      - left of `launcherX - margin` -> `enterHub()`
      - right of `launcherX + margin` -> `enterSleighArea()`
      - on the launcher span -> back to the focus view / hub start
- [ ] Place the player in the target scene at the matching local x
      (clamp to that scene's walk bounds).
- [ ] Keep `cameraY` behaviour as-is for now (vertical is still a single flight
      column); only horizontal becomes map-based.
- Acceptance:
  - steer a little left, land -> hub
  - steer a little right, land -> sleigh area
  - land where you launched -> launcher/hub
  - no visible jump of the launcher at launch.

## Phase 3 - post-flight debrief modal (medium)

- [ ] Track per-run stats: max altitude (already `maxAltitude`), boost
      (`flightBoost`), paper, pudding, birds by type, flight time.
- [ ] Records in `localStorage` (`sfcm.records`): best altitude, best boost,
      most paper, most birds, best run score.
- [ ] Build `#debrief-modal` reusing the drawer/modal styling:
      rows of `LABEL  value`, a "NEW RECORD" tag per beaten record,
      and a Continue button.
- [ ] Hook it into `finish()`: debrief first, then the location transition
      after Continue/Enter.
- [ ] Guard input while it is open (same pattern as `upgradeModalOpen`).
- Acceptance: debrief shows correct stats, records persist across reloads,
  Enter closes and returns to the resolved scene.

## Phase 4 - birds, flock and stamina (gameplay, independent of Phases 2/3)

- [ ] `flock = [{ type, stamina }]`, max 5, trailing behind the rocket.
- [ ] HUD flock slots (small bird icons), same console style.
- [ ] Replace `santa.fuel` with a stamina pool fed by birds (keep fuel as a
      fallback behind a flag while tuning).
- [ ] Thrust drains stamina; a spent bird peels off and flies away.
- [ ] Per-bird values: robin 60, goose 90, owl 120, turkey 150 (tune).
- [ ] Attach visuals: birds trail on ribbons, then harness to the rocket at
      launch.
- Acceptance: picking up birds visibly grows the flock and extends thrust;
  spent birds leave.

## Phase 5 - 12 Days bonus (later)

- [ ] Generate the 12 medallion sprites (same generator, shared frame).
- [ ] Track a set of 12 in `collectStats`; HUD slots.
- [ ] Timer starts on first pickup; complete set within the limit -> bonus
      + record entry.

## Open questions

1. What exactly ends a run - landing on the ground only, or also reaching the
   apex and falling? Today it's "hit the ground".
2. Should landing be continuous along the map, or only three discrete outcomes
   (hub / launcher / sleigh)?
3. Do collectibles persist between runs (currency) or are they per-run score?
   Affects the debrief and records.
4. Should birds be a run resource only, or saved in an aviary between runs?
5. Where do records live - `localStorage` is fine for now?
6. Does the map need to scroll vertically too (different altitudes), or is it
   one vertical column shared by all locations?

## Risks

- **World coordinates (Phase 2)** touch every scene offset. Highest risk of
  visual regressions. Mitigate by introducing `WORLD` without deleting the old
  constants, converting one scene at a time, and screenshot-checking each.
- **Landing resolution** can create loops (land -> hub -> walk right -> climb ->
  focus -> exit right -> sleigh). Decide the intended topology first.
- **Debrief input state**: make sure Enter can't both close the debrief and
  re-trigger an interaction in the scene behind it.
- **Records**: version the localStorage key so shape changes don't crash.

## Test titles to add (to the README list)

- flight: collectible spawns above and offset from Jonathan
- flight: pickup increments the matching count
- flight: collectible despawns off screen
- flight: HUD shows paper/pudding counts
- world: steering left moves worldX left
- world: landing left of the launcher enters the hub
- world: landing right of the launcher enters the sleigh area
- world: the launcher stays at its world position while flying
- debrief: shows the run's stats
- debrief: marks a new record
- debrief: records persist across reloads
- debrief: Enter closes and continues to the resolved scene
- birds: pickup adds a bird to the flock
- birds: flock caps at five
- birds: stamina drains with thrust
- birds: a spent bird leaves the flock

## Suggested order for tomorrow

Phase 0 -> Phase 1 (gets collectibles visible in-game quickly) -> Phase 3
(debrief on top of the existing flight) -> Phase 2 (world map, with the most
care) -> Phase 4 -> Phase 5.

Phase 2 is the one to design on paper before touching code.
