# Phase 2 — Development Log

> Branch: feature/phase-2-playable-wheel  
> Purpose: Record implementation decisions, CI issues, and their resolutions.

## 2026-12-16 — Initial Group category wheel implementation

### Implemented

- Added the Group-only category wheel flow.
- Added six icon-only wheel categories.
- Added an initial Thai deck of 72 cards (12 cards per category).
- Added category-first and card-second random selection.
- Added in-memory per-category draw history so a card is not repeated in its category until that category's pool has been used.
- Added automatic spin, winning segment flash, zoom-in, result reveal, and zoom-out states.
- Added a result card below the wheel in normal document flow to avoid clipping long Thai copy on iPhone.
- Added Spin Again, Rules, and Home actions.
- Added a rules dialog with a voluntary pass option.
- Added reduced-motion handling.
- Preserved the existing home catalog and Phase 1 navigation.

### CI issue 1 — Biome import ordering and formatting

**Symptom:** GitHub Actions Quality Checks failed during the npm run check step because imports were not organized and new TypeScript/CSS files did not match Biome's formatter output.

**Cause:** Several new files were written through the GitHub file editor without running the local Biome formatter first.

**Resolution:**
- Reordered React and module imports to the exact Biome ordering.
- Applied the formatter's expected line breaks to the wheel-engine imports and result-state expression.
- Normalized TypeScript union formatting and long card object formatting.
- Normalized CSS decimal notation, keyframe blocks, selector blocks, and multi-line properties.

### CI issue 2 — SVG ARIA role

**Symptom:** Biome reported lint/a11y/noInteractiveElementToNoninteractiveRole and lint/a11y/useSemanticElements for role="group" on an SVG <g> element.

**Cause:** The role was not appropriate for this SVG grouping element and triggered the accessibility lint rule.

**Resolution:**
- Removed the explicit role="group" attribute.
- Kept the segment's category name available through its SVG <title> and the overall wheel's accessible label.
- Kept the visual wheel segments non-interactive; the actual user action remains the dedicated button.

### CI verification

Final verified commit at this log entry: 32742d8ce5e9150ca3d5b5f2625a83de4bd9a1a3

GitHub Actions run: https://github.com/jirawat00123/WonglaoGame/actions/runs/49744417595

| Check | Result |
|---|---|
| Install dependencies | PASS |
| Biome CI checks | PASS |
| TypeScript check | PASS |
| Vite production build | PASS |

Earlier CI failures were corrected before this successful run. They remain visible in Actions history.

## Pending owner UAT

The following still require real-device testing by the project owner:

- Spin timing and deceleration feel natural on iPhone Safari.
- Pointer aligns precisely with the winning icon after the wheel stops.
- Winner flash, zoom-in, card reveal, and zoom-out read as one continuous sequence.
- Result card and all Thai prompts remain fully readable without clipping on narrow iPhone widths.
- The stopped wheel remains visible while the result card is read.
- Spin Again, Rules, and Return Home work in all expected states.
- The reduced-motion path still reveals the correct result.
- Category/card selections remain consistent across repeated rounds.

Do not mark Phase 2 as passed or closed until owner UAT and explicit closure approval are recorded.


## 2026-12-16 — Wheel UAT correction pass (12 requirements)

### Root causes found and fixes applied

1. **Category icons were missing/too small or not positioned reliably.** Replaced the loose SVG path groups with one nested SVG per category, each fixed at 32×32, centered at the calculated radial midpoint, and rotated to face along the radius. Each icon exposes a Thai accessible name; the wheel SVG has its own non-empty title. No category text is rendered visibly on the wheel.
2. **The ready screen did not expose the expected main action.** The game screen now starts in an explicit `idle` state and always renders a visible primary action. Its label is `หมุนวัดดวง` before play, `หมุนอีกครั้ง` after the result, and disabled `กำลังหมุน...` during animation.
3. **The pointer and winner segment could disagree by half a segment.** The previous segment geometry centered the first segment at `-90 + STEP/2`, while the rotation calculation used `-winnerIndex × STEP`. Segment paths now begin at `-90 - STEP/2 + index × STEP`, so each segment center is `-90 + index × STEP`. The pointer is positioned at `left: 50%` with `translateX(-50%)` inside the same square stage wrapper as the wheel. Rotation uses the requested modulo formula and the same stored `winnerIndex` used to choose the card.
4. **The wheel result state and animation flow were ambiguous.** Replaced the scattered phase timers with an explicit reducer state machine: `idle → spinning → flashing → zoomIn → showCard`; pressing spin again runs `zoomOut → spinning` from the current angle. The spin uses `transitionend` filtered to the element's own `transform`; the flash and zoom phases also use end events. One centralized phase-based fallback effect prevents a stuck animation, and the expected-phase guard prevents a fallback and transition event from advancing a round twice.
5. **The result card and footer could be clipped on mobile.** The wheel screen is now a flex column sized from `100dvh`, with the result card directly below the wheel in normal flow. The card has content-driven height, `min-width: 0`, and `overflow-wrap: anywhere`; controls stay in the flow below it and reserve `safe-area-inset-bottom`. The decorative footer is not rendered on the wheel screen. Home retains its footer.
6. **Desktop width was too broad.** The wheel page shell, including its header, is centered and capped at 430px on desktop. The mobile shell remains responsive at 390px.
7. **Spin Again could jump or reset the wheel.** The next spin is prepared while the previous result remains stored. On click, the wheel zooms out first; only after zoom-out completes is the card state replaced and the next rotation applied relative to the previous rotation.
8. **The Rules dialog could interfere with game state.** Dialog-open state is separate from the reducer state. The dialog remains mounted within the wheel page; closing it preserves phase, winner index, rotation, and result.
9. **Back navigation during motion could leave a transition unfinished.** The in-page back controls are disabled during spinning, flashing, zoom-in, and zoom-out. The wheel page unmounts normally only after navigation is available.
10. **Reduced Motion previously shortened steps rather than removing them.** With `prefers-reduced-motion: reduce`, the selected winner and card are still chosen by the same logic, rotation is set immediately to the selected segment, and the result appears directly. Spin, flash, zoom-in, and zoom-out animations are skipped.

### Test added

- Added `tests/wheelEngine.test.ts`.
- Test 1 runs 1,000 deterministic rounds and verifies that the selected card always belongs to the category addressed by the same `winnerIndex`.
- Test 2 checks every wheel segment against multiple current rotation values and confirms that the selected segment center lands under the top pointer.
- Added `npm test` using the Node test runner through `tsx`, and added the test step to GitHub Actions.

### Latest automated verification

GitHub Actions run 54: https://github.com/jirawat00123/WonglaoGame/actions/runs/49748011659

| Check | Result |
|---|---|
| Dependency installation | PASS |
| Wheel engine unit tests | PASS — 2 tests, including 1,000 rounds |
| Biome | PASS — 9 files checked |
| TypeScript + Vite production build | PASS |

### Scope boundary and remaining device validation

- The approved Phase 2 spec is **Group only (3+ people)**. Duo remains deferred, so there is no Duo deck or second-mode longest prompt to test in this phase. The longest prompt in the current 72-card Group pack is 95 Thai characters; the result card is content-driven and wraps instead of clipping.
- CI verifies tests, lint/format, TypeScript, and the production build. It does not emulate physical iPhone Safari rendering or touch behavior. Owner UAT at 390px iPhone Safari and desktop is still required before Phase 2 can be marked passed or closed.
