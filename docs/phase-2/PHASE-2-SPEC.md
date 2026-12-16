# Phase 2 — Playable Wheel Specification

> Project: WonglaoGame  
> Phase: 2 — Playable Wheel (Group MVP)  
> Status: In progress — implementation branch created  
> Approved user requirements: 2026-12-16  
> Base branch: `feature/phase-1-project-foundation`  
> Working branch: `feature/phase-2-playable-wheel`

## 1. Goal

Turn the Phase 1 wheel preview into a playable category wheel. The wheel chooses a category first, then the game randomly chooses one card from that category and presents it alongside the stopped wheel.

The first playable version supports **Group only (3 or more people)**. Duo is explicitly deferred to a later phase.

## 2. Owner-approved requirements

| Topic | Approved requirement |
|---|---|
| Randomization | Choose a category first; then choose a card from the winning category |
| Wheel appearance | Each wheel segment shows an icon only. No category text is printed inside the wheel |
| Player mode | Group only for this phase; Duo will be added later |
| Result presentation | Show both the stopped wheel and the selected instruction card |
| Result card placement | The card may overlay or sit under the wheel, but its text must not be clipped on iPhone |
| Content | The AI developer prepares the initial Thai card content |
| Spin input | One press starts the wheel; it stops automatically |
| Result actions | Spin again / View rules / Return home |
| Experience sequence | Wait → Spin → Winning segment flashes → Zoom in → Show result → Zoom out |

## 3. Interaction flow

### 3.1 Ready

- Show a stable wheel, category icons, a clear pointer/selection marker, and one primary action: **หมุนวงล้อ**.
- Keep all category text outside the wheel.
- The spin action must be large and thumb-friendly.
- No player registration, player-name entry, or manual stop input is required for this Group MVP.

### 3.2 Spin

- One press starts the complete spin sequence.
- The game engine selects the winning category and a card from that category before the animation starts. The animation must settle on exactly that category; visual result and data result must never disagree.
- The wheel decelerates naturally and stops automatically.
- Disable repeat input while the wheel is in motion to prevent overlapping rounds.

### 3.3 Winning segment and reveal

- After the wheel stops, the winning icon/segment flashes to establish the winning category.
- Zoom the wheel/camera toward the winning segment.
- Reveal the selected category name and the full instruction card.
- Zoom back out after the reveal, returning to the result composition.
- Keep the wheel at the winning angle while the result is being read. Do not silently reset or re-spin it.

### 3.4 Result composition and iPhone readability

- Default layout: wheel on top, result card directly below it in normal document flow. This is the safest default for narrow iPhone viewports and avoids covering essential card text.
- The selected wheel segment remains visibly highlighted after the zoom-out.
- Card height must be content-driven; do not force a fixed card height or clip text.
- Thai text must wrap naturally. Long words and long card prompts must not be truncated with ellipses.
- The result page may scroll vertically when necessary; do not shrink body text excessively to fit one screen.
- All actions remain reachable without overlapping the prompt.

### 3.5 Result actions

- **หมุนอีกครั้ง** — select a new category and card, then repeat the complete sequence.
- **ดูกติกา** — open a concise rules panel/dialog that can be closed to return to the current result without losing it.
- **กลับหน้าหลัก** — return to the home screen.
- The result remains visible until the user chooses one of these actions.

## 4. Initial content model

The game uses structured categories and cards rather than hard-coded UI copy.

Each category contains:
- Stable category ID
- Thai display name (not rendered inside wheel segments)
- Icon identifier used by the wheel
- Accessible label for assistive technology
- Array of playable cards

Each card contains:
- Stable card ID
- Thai prompt text
- Optional short clarification or follow-up instruction only when needed
- Category ID

### Proposed starter deck

The initial content pack is planned as **6 categories × 12 cards = 72 cards**. This is an implementation baseline, not a permanent content limit. The final card quality and variety will be reviewed during owner UAT.

| Proposed category | Purpose | Wheel display |
|---|---|---|
| คำถาม | Questions that are easy for a group to answer | Icon only |
| กล้าทำ | Light, voluntary dares | Icon only |
| ทายใจ | Guess what another person in the group thinks or chooses | Icon only |
| โหวต | Group voting and pointing prompts | Icon only |
| ท้าทาย | Short group-friendly challenges | Icon only |
| เซอร์ไพรส์ | Safe wildcard and unexpected prompts | Icon only |

All prompts must work with at least three people, use natural Thai, be understandable without an operator, and avoid requiring names or a preselected player count. Any prompt that requires a specific number of participants must state a valid Group rule or be excluded.

The initial deck will avoid prompts that pressure players to drink alcohol, require dangerous physical activity, humiliate a participant, disclose private information, or create non-consensual contact. Players must be able to pass on a prompt without penalty.

## 5. Randomization rules

- Select one category uniformly from the active categories.
- Select one card uniformly from the winning category's eligible card pool.
- Do not select a card from a different category than the one shown as the wheel winner.
- Prevent the same card from appearing twice consecutively.
- Proposed session behavior: exhaust the current category's card pool before repeating a card, then reshuffle that category's pool. This behavior will be validated during UAT.
- Keep the randomization logic separate from rendering and animation so that it can be tested independently.

## 6. Animation and feedback

The implementation will tune exact durations during device testing. Initial targets:
- Spin: approximately 4–5 seconds with a clear deceleration.
- Winning segment flash: 2–3 visible pulses.
- Zoom-in and zoom-out: short, intentional transitions that do not delay play.
- Buttons respond immediately to touch and visibly show pressed/disabled states.
- Respect `prefers-reduced-motion`; when motion reduction is enabled, skip or greatly shorten spin/reveal motion while still showing the winning category and card.

## 7. UX/UI and accessibility constraints

All implementation must follow [Project-wide UX/UI Standards](../design/UX-UI-STANDARDS.md):
- Warm Charcoal / Dark Walnut / Whisky Amber identity.
- 8-point spacing grid and restrained typography.
- Minimum 4.5:1 contrast for normal text.
- Real Thai game copy and content-first layout.
- Clear visual hierarchy, thumb-friendly controls, and intentional restraint.
- Visible focus, pressed, disabled, loading, empty, and error states where relevant.
- Reduced-motion support.
- Wheel icons must have accessible names even though no visible text appears in the wheel segments.
- Controls must be keyboard-operable and have clear accessible labels.

## 8. Data and technical design

- React + TypeScript + Vite remain the approved stack.
- Keep category/card data in typed data modules separate from UI.
- Keep random selection in a pure, independently testable game-engine module.
- Keep wheel rotation/reveal state explicit (ready, spinning, winner-flash, zooming-in, showing-result, zooming-out).
- Drive the rendered winning segment from the exact category selected by the game engine.
- Avoid coupling business logic to animation timing.
- Preserve the Phase 1 home screen and route back to it without changing unrelated behavior.

## 9. Out of scope

- Duo mode
- Additional game types beyond the category wheel
- PWA installation and offline caching
- Audio/music, sound effects, and vibration integration
- Multiplayer networking, accounts, room codes, and player-name entry
- Long-term persistence of play history
- Main-branch merge or production release

## 10. Acceptance criteria

- [ ] Group users can start a round with one press.
- [ ] Wheel segments visibly contain icons only, not category text.
- [ ] The wheel automatically stops on the winning category.
- [ ] The selected card belongs to the winning category.
- [ ] The winning segment flashes before zoom-in.
- [ ] The animation follows Wait → Spin → Flash → Zoom in → Show result → Zoom out.
- [ ] The result shows both the stopped wheel and the full card.
- [ ] Wheel remains at the winning angle during result display.
- [ ] Long Thai prompts are fully readable on iPhone; card text is not clipped.
- [ ] Spin again starts a fresh round and repeats the sequence.
- [ ] Rules can be opened and closed without losing the current result.
- [ ] Return home works.
- [ ] Controls are disabled at appropriate times to prevent duplicate input.
- [ ] Reduced-motion preference is respected.
- [ ] Lint and production build pass.
- [ ] Owner UAT is completed before Phase 2 closure.

## 11. Branch and change control

- Work only on `feature/phase-2-playable-wheel`.
- Do not modify `main`.
- Do not merge Phase 2 into `main` without separate explicit owner approval.
- Keep Phase 1 scope intact; Phase 1 is already formally closed.


---

## 12. Owner-approved UAT interaction revision — 2026-12-16

This section records the owner-approved interaction changes made after the first iPhone Safari UAT. Where this revision differs from Sections 2, 3, 6, and 10, this revision takes precedence for the Phase 2 wheel screen.

### 12.1 One game control: the center hub

- Remove the separate **หมุนวัดดวง**, **หมุนอีกครั้ง**, **ดูกติกา**, and **กลับหน้าหลัก** controls from the wheel screen.
- The exact visible center circle of the wheel is the only game input. Do not enlarge its hit area beyond the visible center circle.
- Before play, show the short helper copy **แตะกลางวงล้อเพื่อสุ่ม** below the wheel.
- The center hub gives a subtle breathing/pulse cue while it can accept a spin.
- When the result is displayed, the center hub remains visible and tappable even while the wheel is zoomed.

### 12.2 Spin and result flow

- First spin: center hub tap → wheel spins → winning segment flashes → wheel zooms toward the winning segment → result card appears automatically below the wheel.
- When the wheel is already zoomed on a result, tapping the center hub starts the next spin immediately. Do not require a separate zoom-out step first.
- A spin started from the zoomed result state keeps the enlarged wheel and center hub available throughout that spin. After the next winner flash, reveal the new result without forcing an extra zoom-out/re-zoom cycle.
- Tapping anywhere else on the wheel screen while the result is zoomed triggers zoom-out. This includes the wheel segments, helper copy, and result card; the center hub is the sole exception.
- After zoom-out, keep the current result card visible below the normal-size wheel until the next center-hub tap begins a new round.
- During spinning, flashing, zoom-in, and zoom-out, ignore all screen taps. Do not queue repeated spins or allow a tap to cancel an animation.

### 12.3 Navigation and rules

- Keep the Wonglao brand logo/wordmark in the wheel header; hide the secondary header tagline on the wheel screen.
- Tapping the brand logo returns to the home screen, except while an animation is active, when all taps are ignored.
- Remove the in-wheel Back control. A left-edge swipe returns to the home screen only when no wheel animation is active.
- Rules are available from the home screen before entering the wheel. Do not expose a rules control inside the wheel screen.
- The home screen retains the rules dialog and its close action.

### 12.4 Reduced motion

- With `prefers-reduced-motion: reduce`, skip wheel rotation, winner flash, and zoom animation.
- Select the winning category and its matching card using the same game engine, then show the result immediately at normal wheel scale.
- Keep the center hub as the only game input for starting the next round.

### 12.5 Acceptance criteria for the revised interaction

- [ ] No separate spin, spin-again, rules, or back buttons appear on the wheel screen.
- [ ] Only the visible center hub starts a round.
- [ ] Center hub hit area matches the visible center circle and remains available while zoomed.
- [ ] The center hub starts the next spin immediately from the zoomed result state.
- [ ] The winning segment flashes before the initial zoom-in.
- [ ] The result card appears automatically after the initial zoom-in and remains below the wheel.
- [ ] Tapping anywhere except the center hub while zoomed starts zoom-out and keeps the card.
- [ ] All taps are ignored during spin, flash, zoom-in, and zoom-out.
- [ ] Brand logo returns home; left-edge swipe returns home only outside animation.
- [ ] The wheel header displays only the Wonglao logo/wordmark.
- [ ] Rules are reachable from Home only.
- [ ] Reduced-motion mode skips spin, flash, and zoom while preserving the correct random result.
