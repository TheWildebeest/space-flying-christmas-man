# 🚀 Space Flying Christmas Man

Single-file HTML5 canvas game about Jonathan Christmas riding a rocket through a thunderstorm. No build tools, no dependencies.

## Run

```sh
./serve.sh          # http://localhost:8000/
./serve.sh 8080     # custom port
```

`file://` is not supported (the game fetches audio and sprite assets over HTTP). Any static server works, and that mirrors what GitHub Pages serves.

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
8. **Shop**: Jonathan walks in, the shop owner chats with him (welcome on the first visit, then random ambient lines), and the wall items equip upgrades. Walk into the left door to leave.
9. **Launcher**: the steam launcher with the oscillating pressure meter; Space launches, ← returns to the hub.

## Controls

| Input | Menu / tutorial | Game |
|---|---|---|
| ◀ ▶ / A D | Walk (scrolls the world) | Steer / tilt |
| Space | Jump | Launch, then hold to thrust |
| ↓ | — | Settle down |
| Esc | — | Pause / resume (window blur also pauses) |

## HUD

Altitude (metres, calibrated to a 1.8 m Santa), fuel and the launch boost.

## The storm

Night sky, heavy rain, storm clouds and lightning. Intensity rises with altitude: more clouds, denser rain and more frequent bolts the higher you fly. Lightning is visual only for now.

## Audio

- Intro theme while the menu and tutorial screens are up (starts when Continue is clicked, which satisfies browser autoplay rules); it fades out when the game starts.
- Launch theme loops through Web Audio while the power meter is active; it stops on launch.
- Flight theme starts at 57.975 s on launch, loops from the beginning, and stops at the top of the arc.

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

- `sprites/` — 4×4 sprite grids (`jc-walk.png`, `jc-jump.png`, `jc-idle.png`, `jc-main.webp`)
- `music/` — intro, launch and flight themes
- `fonts/molle.woff2` — display font for the game title
- `dialogue.json` — shop-owner dialogue (`welcome` on the first visit, `ambient` picked at random afterwards)
- `tutorial-screen.png`, `favicon.png`, `santa-sprite.png` (in-game Santa)

## Known limitations

- No best-score persistence.
- Lightning doesn't hit Jonathan yet (visual only).
- The tutorial character is a DOM element; the game is canvas.

## Features

| Title | Description | Done |
|---|---|---|
| Press [Enter] key to continue on loading screen | Text should say [Continue ⏎ ] | ❌ |
| Gameplay hub ambient sfx | Wind blowing in the background should play on loop (`sfx/wind-1.mp3`)  | ❌ |
| More steam! | More steam, and even MORE steam when the machine is working | ❌ |
| Enter to interact | In tutorial, instead of Enter to chat, Enter to interact. E.g. turn street lights off, basic dialogue etc | ❌ |
| Enter to play | Play button after tutorial should say Play ⏎ | ❌ |
| Collectibles | Jonathan should collect items during flight to use for purchasing upgrades | ❌ |
| Jonathan's start position | Currently he walks to the centre of the screen. Instead I'd like for him to walk until he's just past the shop, on the snow. | ❌ |
| One chat per shop | Should only be able to speak to the shopkeeper once per visit | ❌ |
| Piston mechanism visible | Remove solid black fill, draw piston mechanism -> Jonathan Christmas -> black layer with opacity -> piston chamber/frame. | ❌ |
<!-- |---|---|---| -->

## Bugs

| Title | Description | Fixed |
|---|---|---|
| Gameplay music continuity | When transitioning between the launcher and the main gameplay view, or the shop and the main gameplay view, the music should pick up where it left off instead of restarting from the beginning | ❌ |
| Floating assets | In gameplay, the shop, character, and launcher all appear floating above the ground | ❌ |
| Snowfall changes direction with character | When moving left or right, the snow moves in the same direction instead of falling vertically. | ❌ |
| Pause screen not pausing music | From the main gameplay hub, pausing the game with ESC does not pause the music | ❌ |
| Jonathan always stops after entering gameplay hub | When Jonathan first enters the gampeplay hub, he automatically walks to the right and stops in the center. If the player is holding the right arrow key during this walk in, he should just continue walking once he has reached the middle. But instead he stops, and the player has to release and re-press the arrow key | ❌ |
| Jonathan appears in front of the flywheel | When walking on the launcher, Jonathan should be behind the machinery | ❌ |
| Right stairs not flush with left canvas border | In the sleigh scene the stairs need to be moved left so they are at the edge of the canvas| ❌ |
<!-- |---|---|---| -->

## TODO - misc

- **Single character atlas:** once all movements and sprites are final, pack the idle / walk / jump frames into one atlas and switch states by moving `background-position` only. Swapping `background-image` can blank a frame while the browser decodes the new sheet; the atlas removes that class of flicker for good.

- **Add WebLLM to chat with Jonathan Christmas!!!**
