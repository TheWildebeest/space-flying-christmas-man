# Implementation Plan: Timing-Based Launch Boost

This plan outlines the implementation of a "Rocket Santa" style launch mechanism where the initial upward velocity is determined by a timing-based power meter.

## 1. Objective
Replace the static launch velocity with a dynamic boost that rewards the player for timing their launch when a "power meter" is at its peak.

## 2. Technical Changes

### A. State Management
- Add `power` variable to track the oscillation state.
- Add `powerSpeed` to control how fast the meter cycles.

### B. Update Loop Logic
- Update the `power` variable in every frame using `power += powerSpeed * dt`.
- Calculate a `currentPower` value using `Math.sin(power)`, which provides a smooth oscillation between -1 and 1.

### C. Launch Logic
- Modify the `launch()` function to capture the `currentPower` at the exact moment of the click.
- Normalize the power value from the `[-1, 1]` range to a `[0, 1]` multiplier.
- Apply the boost: `santa.vy = MAX_BOOST * boostMultiplier`.
- *Note: `MAX_BOOST` is set to -15 to provide a significant "pop" off the ground.*

### D. Visual Feedback
- Add a text display or visual indicator in the `draw()` function to show the current "Launch Power" percentage to the player.

## 3. Expected Behavior
- **Perfect Timing:** Clicking when the meter is at 100% results in a high-velocity launch.
- **Poor Timing:** Clicking when the meter is at 0% results in a very weak or non-existent launch.
- **Visuals:** The player should see a "Launch Power" percentage updating in real-time before they click the button.

## 4. Verification Steps
1. Verify that the `power` variable oscillates correctly.
2. Verify that clicking "Launch" at different points in the cycle results in different starting `santa.vy` values.
3. Confirm that the visual indicator accurately reflects the boost being applied.
