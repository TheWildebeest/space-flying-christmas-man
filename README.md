# 🚀 Space flying christmas man

Single-file HTML5 canvas game — no build tools, no dependencies. Just open `space-flying-christmas-man.html` in a browser. Labeled **Prototype 02.5: Steering update (missing horizontal velocity)**.

## Gameplay

- Santa is strapped to a **single rocket** on a rolling green meadow (720×440 canvas).
- **Steering:** hold ◀ / ▶ (or ← → / A / D) to **tilt the rocket** — Santa leans into the hold, which pushes him up or settles him down. He stays over the launch pad; no horizontal movement.
- **Thrust:** hold 🔥 THRUST (or SPACE) to fire the rocket. It burns **fuel (100%)**, so you're managing a limited budget to climb.
- Simple vertical physics: thrust −0.55, steering ±0.4, gravity +0.12, flame particles spawn while burning.
- Camera scrolls up as you climb; HUD tracks **altitude, fuel, and horizontal speed**.
- Landing back down ends the flight with your max altitude score; SPACE also launches from the ready state.

## Code structure

One IIFE, ~150 lines, in `rocket_santa_steering.html`:

| Function | Role |
|---|---|
| `reset()` / `launch()` | Flight state, win-condition reset |
| `update(dt)` | Physics: rocket tilt & steering thrust, rocket fire, gravity, particles, altitude, landing detection |
| `draw()` / `drawSanta()` / `drawCloud()` | Sky gradient, parallax clouds, hills, Santa (drawn with rects/curves) |
| `bindHold()` | Pointer capture for touch buttons + keyboard bindings, window-blur safety |

## Known limitations

- **No scoring tiers / win goals** — just "reached X metres", no target (e.g., reach a cloud, deliver presents).
- **No difficulty or lose condition** other than landing — a flight can last forever on fuel.
- **No sound, no pause, no best-score persistence.**
- Fuel never regenerates; landing ends the flight and restarts instantly.
