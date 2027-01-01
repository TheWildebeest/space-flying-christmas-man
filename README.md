# 🚀 Space Flying Christmas Man

Single-file HTML5 canvas game about Jonathan Christmas riding a rocket through a thunderstorm. The browser version has no build tools or dependencies; the Electron desktop wrapper lives in `electron/`.

## Run

```sh
./serve.sh          # http://localhost:9627/
./serve.sh 8080     # custom port
```

For a slow-motion pass over animation frames, append `?slow=10` (or another
factor) to the URL, e.g. `http://localhost:9627/?slow=10`.

`file://` is not supported (the game fetches audio and sprite assets over HTTP). Any static server works, and that mirrors what GitHub Pages serves.

## Browser (GitHub Pages)

Pushing to `main` deploys the browser build through `.github/workflows/pages.yml`. Once Pages is enabled for the repository (Settings → Pages → Source: **GitHub Actions**), the game is playable at:

https://thewildebeest.github.io/space-flying-christmas-man/

## Desktop app (Electron)

```sh
npm install
npm start          # run the Electron app
npm run dist:mac   # macOS DMG + zip (x64 and arm64)
npm run dist:win   # Windows NSIS installer + portable exe (x64)
npm run dist:all   # both platforms
```

Build output goes to `dist/`. The Electron app launches full screen; press **F11** to toggle full screen. The Electron main process serves the game through a privileged `app://` protocol so `fetch`, `HEAD` requests and audio/video range requests work without a local web server.

## Screens

The game is a sequence of four views:

| View | What it is |
|---|---|
| **Loading screen** | Minimal terminal-style screen (`loading...` + block progress bar) while every asset downloads and decodes. In a browser a **Continue** button then appears, whose click unlocks audio playback. |
| **Menu screen** | The card with Jonathan Christmas's image and the **Tutorial** / **Play** buttons, rendered over the tutorial scene with the North Pole already in place. |
| **Tutorial screen** | The scrolling winter scene: Jonathan walks in, the ◀ ▶ and ␣ prompts teach moving and jumping, and the final **PLAY** button appears. |
| **Game** | The rocket flight itself: launch power meter, storm, HUD and the pause screen. |

## How it plays

1. The **loading screen** preloads every asset with a console-style progress bar, then reveals the **menu screen**.
2. The **menu screen** appears over the **tutorial screen** scene (winter background, Molle title, intro theme). *Tutorial* starts the walk-in; *Play* skips straight to the celebration and the game.
3. On the **tutorial screen**:
   - Jonathan walks in; ◀ ▶ scroll the world (he walks in that direction). Releasing returns him to idle and stops the world.
   - After trying both directions, the prompt switches to ␣ to jump.
   - After the first jump, **PLAY** appears.
4. **Celebration** → confetti, then the tutorial screen fades into the **game**.
5. **Launch**: the power meter sweeps 0 → 100 → 0 with an eased curve. Press Space to launch; the value at that moment becomes the boost (0–100%).
6. **Flight**: hold Space to burn fuel and climb, ◀ ▶ (or A/D) to steer, ↓ to settle. At the top of the arc Jonathan flips upside down and thrust only pushes downward. Landing returns to the hub.
7. **Hub**: Jonathan walks in between the shop (left) and the launcher (right). Walk up the stairs to reach the launcher, or into the shop door.
8. **Shop**: Jonathan walks in, the shop owner chats with him. A new game always opens with the welcome dialogue; after that, any available gift or paper trade comes first, followed by one ambient dialogue per visit. Ambient dialogues play in random order without repeating until all have played, then the cycle resets. Dialogue progress is saved. Walk into the left door to leave.
9. **Launcher**: the steam launcher with the oscillating pressure meter; Space launches, ← returns to the hub.

## Controls

| Input | Menu / tutorial | Game |
|---|---|---|
| ◀ ▶ / A D | Walk (scrolls the world) | Steer / tilt |
| Space | Jump | Launch, then hold to thrust |
| ↓ | — | Settle down |
| Esc | — | Pause / resume |

## HUD

Altitude (metres, calibrated to a 1.8 m Santa), fuel and the launch boost.

## The storm

Night sky, heavy rain, storm clouds and lightning. Intensity rises with altitude: more clouds, denser rain and more frequent bolts the higher you fly. Lightning is visual only for now.

## Audio

- Intro theme while the menu and tutorial screens are up (starts when Continue is clicked, which satisfies browser autoplay rules); it fades out when the game starts.
- Launch theme loops through Web Audio while the power meter is active; it stops on launch.
- Flight theme starts at 57.975 s on launch, loops from the beginning, and stops at the top of the arc.
- Walking loops: `sfx/walking-loop-snow.mp3` outside the shop (including the tutorial) and `sfx/walking-loop-wood.mp3` inside the shop; they play only while Jonathan is walking, pause during jumps, and never carry between the snow and shop scenes.
- Jumping plays one of `sfx/jump-1.mp3` … `sfx/jump-5.mp3`.
- Falling plays a shuffled one of `sfx/fall-scream-1.mp3` … `sfx/fall-scream-5.mp3`; burning up plays `sfx/fall-burn-scream-1.mp3`.
- Landing after a flight plays one of `sfx/impact-1.mp3` … `sfx/impact-5.mp3`, chosen by impact speed.
- Gameplay ambience (`music/gameplay-ambience.mp3`) plays occasionally: after 30 seconds in an outdoor scene it plays once through; once started it continues across the hub, launcher (unmounted) and sleigh, only stopping when entering the shop or loading into the launcher. After it finishes, the 30-second wait resets.
- Scene music fades out over the 380 ms transition and fades in on the new scene, matching the screen fade.

## Code structure

One IIFE in `index.html`:

| Function | Role |
|---|---|
| `frame()` | rAF loop: storm, scenery, game update, then draw |
| `update(dt)` | Physics: thrust, steering, gravity, fuel, particles, altitude, landing |
| `draw()` / `drawSanta()` | Storm scene, rain, lightning, Santa sprite |
| `updateStorm()` | Rain, lightning timing and flash |
| `updateScenery()` | Hills, snow and props scrolling on the tutorial screen |
| `updateShop()` / `openDialogue()` / `advanceDialogue()` | Shop walking, wall upgrades and dialogue |
| `launch()` / `finish()` / `reset()` | Round state |
| `startTutorial()` / `tutorial` | Tutorial screen walk-in, prompts and jump |
| `beginCelebration()` / `startGame()` | Confetti → game start |
| `setPaused()` | Pause screen and audio suspension |
| `preloadGameAssets()` | Loading screen and asset decode |
| `makeTrack()` / `startTrack()` / `stopTrack()` | Web Audio themes |

## Assets

- `sprites/` — 4×4 sprite grids (`jc-walk.png`, `jc-jump.png`, `jc-idle.png`, `jc-crouch.png`, `jc-fly.png`, `jc-fall.png`, `jc-fall-crouch.png`); `jc-main.webp` for the menu and celebration art
- `music/` — intro, launch and flight themes
- `fonts/molle.woff2` — display font for the game title
- `dialogue.json` — all shopkeeper dialogue: `welcome`, `ambient`, `trade` (asks, plural names, number words, offer/choices/replies and placeholders) and `gifts` (birdcage, partridge, bird feed, bird brain)
- `tutorial-screen.png`, `favicon.png`, `santa-sprite.png` (in-game Santa)

## Known limitations

- No best-score persistence.
- Lightning doesn't hit Jonathan yet (visual only).
- The tutorial character is a DOM element; the game is canvas.

## Features | Major

| Title | Description | Done |
|---|---|---|
| Post-win easter eggs | Weather can change between flights, Jonathan can get electrocuted or be too heavy to fly | ❌ |
| Intro video / animation / text | Add assets and text, fix font | ✅ |
| Dialogue-based upgrades system | talk to shopkeeper prompt shows when you have things he wants, and he offers you an item (worm, grass, clover, mouse etc) in return | ✅ |
| Collectibles | Jonathan should collect items during flight to use for purchasing upgrades | ✅ |
| Save game automatically | Store game state locally and resume when the game is opened and Play is clicked next time. Add a menu option to start a new game. | ✅ |
| Environment suit required for atmosphere milestones | Lightning suit and space suit for upper levels | 🙅🏼 |

## Features | Minor

| Title | Description | Done |
|---|---|---|
| More steam! | More steam, and even MORE steam when the machine is working | ❌ |
| Publish | Make downloadable electron app | ❌ |
| Launcher retains state between runs | Wherever the launcher ends up after it grinds to a halt, it should start from that position when it boots up next time. | ✅ |
| Enter to play | Play button after tutorial should say Play ⏎ | ✅ |
| Enter to interact | In tutorial, instead of Enter to chat, Enter to interact. E.g. turn street lights off, basic dialogue etc | ✅ |
| Fall sprite | Fall sprite for descent | ✅ |
| Piston mechanism visible | Remove solid black fill, draw piston mechanism -> Jonathan Christmas -> black layer with opacity -> piston chamber/frame. | ✅ |
| Press [Enter] key to continue on loading screen | Text should say [Continue ⏎ ] | ✅ |
| Gameplay hub ambient sfx | Wind blowing in the background should play on loop (`sfx/wind-1.mp3`)  | ✅ |
| One chat per shop | Should only be able to speak to the shopkeeper once per visit | ✅ |
<!-- |---|---|---| -->

## Bugs

| Title | Description | Fixed |
|---|---|---|
| Fix airliner sprite | Low quality | ❌ |
| Fix rocket sprite | Fins are wrong way round, quality too small | ❌ |
| Remove flight particles | Remove jetpack burn particle effect | ✅ |
| Consistent casing for buttons | Uppercase (flight debrief done button) | ✅ |
| Upgrades shelves too low | Move the shelves up so the Jonathan does not cover them when he walks past | ✅ |
| Pause screen not pausing music | From the main gameplay hub, pausing the game with ESC does not pause the music | ✅ |
| Jonathan always stops after entering gameplay hub | When Jonathan first enters the gampeplay hub, he automatically walks to the right and stops in the center. If the player is holding the right arrow key during this walk in, he should just continue walking once he has reached the middle. But instead he stops, and the player has to release and re-press the arrow key | ✅ |
| Gameplay music continuity | When transitioning between the launcher and the main gameplay view, or the shop and the main gameplay view, the music should pick up where it left off instead of restarting from the beginning | ✅ |
| Floating assets | In gameplay, the shop, character, and launcher all appear floating above the ground | ✅ |
| Snowfall changes direction with character | When moving left or right, the snow moves in the same direction instead of falling vertically. | ✅ |
| Jonathan appears in front of the flywheel | When walking on the launcher, Jonathan should be behind the machinery | ✅ |
| Right stairs not flush with left canvas border | In the sleigh scene the stairs need to be moved left so they are at the edge of the canvas| ✅ |
<!-- |---|---|---| -->

## TODO - misc

- **Single character atlas:** once all movements and sprites are final, pack the idle / walk / jump frames into one atlas and switch states by moving `background-position` only. Swapping `background-image` can blank a frame while the browser decodes the new sheet; the atlas removes that class of flicker for good.

- **Add WebLLM to chat with Jonathan Christmas!!!**

- **Add tests.** Cover the current behaviour before any refactor. Brain-dump of candidate test titles:
  - loading: bar reaches 100%
  - loading: Continue appears when ready
  - loading: Enter activates Continue
  - loading: Enter does nothing before ready
  - loading: Enter does not double-fire the Continue handler
  - loading: Continue unlocks audio and shows the menu
  - menu: Play skips the tutorial
  - menu: Tutorial starts the walk-in
  - tutorial: Jonathan walks in and arrives
  - tutorial: left/right scroll the world
  - tutorial: releasing a direction returns to idle
  - tutorial: jump prompt appears after both directions
  - tutorial: PLAY appears after the first jump
  - tutorial: Enter opens the chat dialogue
  - tutorial: chat dialogue closes and reveals PLAY
  - tutorial: celebration fades into the game
  - hub: intro walk-in ends at the start position
  - hub: left/right move Jonathan
  - hub: jump works
  - hub: stairs raise and lower him by step height
  - hub: climbing the left stairs at the 2nd step enters the launcher
  - hub: climbing the right stairs at the 2nd step enters the launcher
  - hub: descending the stairs does not enter the launcher
  - hub: shop prompt only appears within the door bounds
  - hub: Enter at the shop door enters the shop
  - hub: no shop prompt outside the door bounds
  - sleigh: right launcher exit lands him on the 2nd stair
  - sleigh: climbing left re-enters the launcher on the 3rd stair facing left
  - sleigh: sleigh is drawn on the ground
  - sleigh: weather matches the equipped level
  - sleigh: jump works
  - launcher: enter from the left appears on the left 3rd stair facing right
  - launcher: enter from the right appears on the right 3rd stair facing left
  - launcher: turning back at the 3rd stair returns to the hub at the 2nd stair
  - launcher: mount prompt shows when touching the pad
  - launcher: mount prompt hides just outside the platform width
  - launcher: Enter mounts only within the platform width
  - launcher: mounting snaps to the piston centre
  - launcher: mounting starts the pressure meter and launch theme
  - launcher: Enter while aiming does nothing
  - launcher: Space while aiming launches
  - launcher: Space off the pad jumps
  - launcher: a fresh direction press releases the pad
  - launcher: walking off the pad winds the machine down
  - launcher: pressure follows piston height
  - launcher: pressure is 0 at the bottom and 100 at the top
  - launcher: flywheel speed is constant
  - launcher: non-circular gears shape the crank speed
  - launcher: pressure changes slowly near 0% and quickly near 100%
  - launcher: launch boost equals the captured power level
  - launcher: 100% gives the maximum boost
  - launcher: 0% gives the minimum boost
  - launcher: flywheel coasts to a stop after leaving
  - launcher: wind loops in the focus view
  - launcher: wind fades in on entry and out on exit
  - launcher: wind continues during flight
  - launcher: left edge exit places him on the left
  - launcher: right edge exit places him on the right
  - launcher: piston chamber frame draws in front of Jonathan
  - launcher: Jonathan rides the pad vertically
  - shop: Enter at the door enters
  - shop: entry position is just right of the door
  - shop: talk prompt shows on entry
  - shop: Enter away from the door starts dialogue
  - shop: dialogue advances and closes with Enter
  - shop: prompt hides during dialogue
  - shop: touching the door shows the exit prompt
  - shop: Enter at the door exits
  - shop: exit places him right of the door
  - shop: top shelf shows one pile per paper type, second shelf shows bird cage/pear/birdfeed/nest placeholders, and the counter shows the current target upgrade
  - shop: box colours match their asset groups
  - shop: clicking a box opens its modal with the right title
  - shop: clicking the backdrop closes the modal
  - shop: Close button closes the modal
  - shop: Escape closes the modal instead of pausing
  - shop: Enter closes the modal
  - shop: movement is frozen while the modal is open
  - shop: jump is disabled while the modal is open
  - shop: right edge fades into the back room
  - shop: back room is empty
  - shop: left edge fades back to the shop
  - shop: room transitions use a fade
  - shop: boxes are not clickable in the back room
  - shop: music starts on entry
  - shop: music pauses on exit and resumes at the same position
  - shop: music pauses with the pause screen
  - shop: exit prompt is hidden while shopExitBlocked
  - flight: Space launches with the meter's boost
  - flight: holding Space burns fuel and climbs
  - flight: releasing Space stops thrust
  - flight: left/right steer and tilt
  - flight: down settles the rocket
  - flight: fuel drains and clamps at 0
  - flight: Santa flips at the top of the arc
  - flight: thrust pushes down after flipping
  - flight: landing returns to the hub
  - flight: flight theme starts at the offset
  - flight: flight theme stops at the apex
  - flight: altitude HUD updates in metres
  - flight: boost display shows the captured percentage
  - audio: menu theme plays on Continue
  - audio: menu theme stops on entering the hub
  - audio: hub is silent
  - audio: launch theme starts and stops with aiming
  - audio: pause suspends audio and resume restores it
  - input: Enter key repeat does not double-toggle interactions
  - input: Escape toggles pause and resumes
  - input: window blur clears held keys without pausing
  - input: held directions do not leak between scenes
  - render: every scene draws without throwing
  - render: sprites are loaded before use
  - render: weather differs between snow and storm
  - geometry: floorHeightAt matches each stair surface
  - geometry: assemblySurfaceY is null off the structure
  - geometry: stairIndexAt boundaries
  - geometry: crankAngleFromWheel is monotonic when variation < 1
  - geometry: crankAngleFromWheel is periodic
  - geometry: pressureFromAngle stays within 0..100
  - geometry: launcherGeometry never takes the root of a negative
  - assets: every preloaded file returns 200 and decodes
  - smoke: no console errors on load

- **Refactor to create scene modularity and set up a DDD-based upgrades system.**
