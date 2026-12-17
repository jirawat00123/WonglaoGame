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

---

## 13. Owner-approved immersive result presentation — 2026-12-16

This section supersedes the previous result-layout and Reduced Motion presentation details where they conflict with this revision. The approved randomization engine, six Group categories, 72 existing card prompts, full-wheel view, wheel icons, and navigation model remain unchanged.

### 13.1 Scope and protected behavior

- Group only (3 or more people). Duo remains deferred and no Duo content is to be created.
- Do not change the randomization method: choose the winning category first, then choose a card from that exact category.
- Do not change the full-wheel composition, segment icons, category order, or the initial pre-spin helper text.
- Do not add a new game button. The center hub remains the only game control.
- Do not rewrite, restructure, or add data to the existing 72 cards.

### 13.2 Immersive winner composition

- After the winning segment flashes, move into a full-screen result composition.
- The enlarged wheel is positioned with its center hub at the bottom-center of the viewport. The upper portion of the wheel rim remains visible as an amber arc.
- The selected segment is emphasized as a broad light wedge extending from the center hub toward the upper rim. Other segments are dimmed into the background.
- The result frame sits above the light wedge, centered in the upper-middle area. Use a dark background at approximately 90% opacity, an amber border, and a restrained text shadow for high contrast.
- Keep the brand logo/wordmark in the existing header. There are no Back or Rules controls inside the wheel screen.

### 13.3 Result text hierarchy and card-data preservation

- Display the category name first in medium-sized bold amber text.
- Display a condition/detail line only when the card explicitly provides one. If absent, omit the line and its spacing completely.
- Display the main action/prompt in bold cream text as the largest text on the screen.
- Dynamically reduce the main text from a maximum of 80px to a minimum of 32px as required by the available space. Text may wrap naturally; never use ellipses, clipping, or hidden overflow to conceal content.
- Show the muted helper line **แตะที่ว่างเพื่อกลับ** below the result text.
- The current 72-card data model provides only `id` and `prompt`; none of the current entries has a separate condition/action field. Therefore, all 72 existing prompts are displayed verbatim as the main text. No condition or command is to be inferred, generated, or split from punctuation. The renderer may display separate layers only if the data explicitly supplies them later; this revision does not change the existing card data.

### 13.4 Center hub and navigation

- Keep the center hub at the bottom-center position as the enlarged wheel moves.
- In the immersive result state, show the existing Wonglao mark and **หมุนอีกครั้ง** label inside the center hub.
- The center hub must remain one tappable control with a hit area of at least 52px and must not overlap the result frame.
- Tapping the center hub starts the next spin immediately. Tapping the empty background outside the hub zooms back to the full-wheel view while retaining the selected result in the normal result layout.
- Tapping the existing brand logo is the primary route back to Home. The left-edge swipe is only a secondary fallback and is enabled only in standalone display mode to avoid competing with iOS Safari's native edge-back gesture.

### 13.5 Motion and Reduced Motion

- Normal reveal order: winning segment flash → wheel transform/zoom → result-frame opacity fade-in.
- Keep animation limited to transform and opacity for the reveal composition; wheel rotation remains its existing transform transition and the winning flash remains an opacity cue.
- Respect `prefers-reduced-motion: reduce`: skip rotation/flash/zoom transitions and present the immersive result composition immediately in its static final state. The result and center-hub interactions remain available.
- The frame must remain above the spotlight wedge throughout the reveal.

### 13.6 Required UAT

- At 390px viewport width, test the longest existing prompt in each of the six categories. Confirm the entire prompt is readable, with a font size no smaller than 32px, natural wrapping, and no ellipsis, clipping, or hidden text.
- Confirm a card without a condition does not leave an empty condition row.
- Confirm the center hub is at least 52px, remains tappable at the bottom-center, and does not collide with the result frame.
- Confirm tapping the hub rerolls without first zooming out; tapping empty space zooms out and preserves the current result.
- Verify the logo returns to Home on a physical iPhone. Test the optional standalone-only edge gesture separately; do not treat Safari's native edge-back gesture as the app's navigation path.
- Verify the reduced-motion preference shows the final result immediately without animated transitions.
- Confirm full-wheel view, segment icons, card data, and randomization behavior are unchanged.


---

## 14. Owner UAT corrective revision — immersive composition polish — 2026-12-16

This revision addresses the owner's eight reported display defects without changing the approved Group game behavior.

### 14.1 Prompt wrapping

- Digit sequences connected by hyphens, such as `1-2-3`, must remain on a single line.
- Thai prose around these groups must still wrap naturally.
- Rendering must preserve the exact original prompt text. Do not rewrite the card or replace punctuation in the stored data.

### 14.2 Center hub

- The same center control remains the only spin/reroll action.
- Increase the relative size and spacing of the existing brand mark and **หมุนอีกครั้ง** label so they are visually distinct within the hub.
- Retain a hit target of at least 52px and do not add another button.

### 14.3 Winner light and wheel rim

- Increase the winning wedge's amber/cream light intensity so it is unmistakable against the dimmed wheel.
- Render a visible amber arc along the upper wheel rim during the immersive winner state.
- Do not add the arc or spotlight to the initial full-wheel/idle state.

### 14.4 Frame and helper text

- Maintain at least 24px nominal left/right clearance for the result frame on a 390px viewport.
- Increase **แตะที่ว่างเพื่อกลับ** to 16px with a brighter cream tone and clear contrast.
- Increase the existing under-wheel instruction to 16px and a stronger amber/cream contrast, without changing its wording.

### 14.5 Wheel placement

- Center the enlarged wheel on the viewport's horizontal axis; do not rely on an auto margin after switching the layout to block.
- Anchor the hub near the bottom of the viewport using a bottom offset that respects `safe-area-inset-bottom`.
- Keep the zoom/zoom-out effect on transform only. The zoom-out target must return to the normal centered wheel composition.

### 14.6 Protected behavior

- Keep Group only.
- Keep the category/card randomization algorithm, wheel category order, icons, card data, the initial full-wheel appearance, navigation, and single-center-control interaction unchanged.
- Reduced Motion must use the same final geometry without animated transforms or opacity transitions.

### 14.7 Acceptance checks

- [ ] `1-2-3` stays together while the surrounding Thai sentence can wrap naturally.
- [ ] The center mark and **หมุนอีกครั้ง** label are legible and do not overlap.
- [ ] The winning wedge is clearly visible and the upper amber rim arc is present only after a winner is selected.
- [ ] Result frame has at least 24px horizontal gutter on 390px viewport.
- [ ] The blank-area return hint is 16px and high contrast.
- [ ] The wheel center and hub align with the viewport centerline and bottom safe area.
- [ ] Under-wheel instruction is clearly readable in the idle and zoomed-out wheel views.
- [ ] The original 72 prompts, card selection, and full-wheel/idle view are unchanged.
- [ ] Reduced Motion, reroll, and zoom-out interaction tests pass.


---

## 15. Owner-approved UAT corrective revision — fixed game viewport and anchored result composition — 2026-12-17

This revision supersedes earlier wheel-screen placement, result-frame, and scroll guidance wherever it conflicts with the explicit owner decisions below. Group-only scope, the six existing categories, 72 card prompts, randomization, wheel icons, and the one-center-control interaction remain protected.

### 15.1 Stable wheel center through every state

- The wheel geometric center must occupy exactly the same screen coordinate in the full-wheel, spin/flash, zoomed-result, and zoom-out states.
- Zoom is a scale-only change around that fixed center. It must not translate the wheel horizontally or vertically.
- The zoom-out end state must return to the exact original full-wheel center coordinate.
- The center-hub control must share the same anchor coordinate and scale as the visible SVG hub; it is rendered in a separate higher stacking layer so the result frame cannot cover it.

### 15.2 Result frame, hub, and instruction hierarchy

- The existing center hub remains the only game control.
- The hub must stay clearly visible and tappable throughout result display. Its stacking layer is above the result frame.
- Position the result frame only in the available area above the center hub; its bottom edge must leave clearance for the largest zoomed hub.
- Put the instruction outside the result frame and below the center hub. In the zoomed result state it reads **แตะที่ว่างเพื่อกลับ** and remains visible; after zoom-out the normal helper appears below the full wheel.
- Keep the full result text readable. The frame must adapt to available height and must not cover the hub or the under-hub instruction.

### 15.3 Viewport and scrolling

- On the game screen, both mobile and Desktop use the available 100dvh content area below the persistent site header. The game itself must not scroll.
- Lock document/body scrolling only while the game route is active; release that lock on Home.
- Use hidden overflow and overscroll-behavior: none on the game viewport to prevent scroll chaining.
- Keep the header and Home logo visible and tappable throughout game states.
- Hide visible scrollbars site-wide without disabling Home page scrolling. The Home page remains normally scrollable.

### 15.4 Adaptive prompt text and overflow policy

- Main prompt starts at 80px and automatically reduces as needed, in 2px steps, down to 32px.
- Fit calculation must use the actual result-frame and prompt dimensions after layout, not a fixed viewport-height estimate.
- Do not scroll inside the frame, split the result into pages, use ellipses, clip, or truncate any text.
- If a card still cannot fit at 32px on a 390px-wide viewport, do not invent another layout or lower the minimum. Report the card ID and ask the owner before changing the design.
- Keep the original prompt exactly as stored. Digit groups joined by hyphens remain unbroken.
- Keep a development diagnostic for the longest prompt so its actual font size and fit status can be read at the target viewport.

### 15.5 Winner light

- Retain the broad, visible amber/cream light wedge over the winning segment.
- Add a thin, restrained amber glow around the complete 360-degree wheel rim during winner reveal.
- Avoid neon, violet, or blue. Keep the dark opaque result surface and cream text as the strongest visual priority.

### 15.6 Acceptance checklist

- [ ] Wheel center coordinate stays fixed through full wheel, spin/flash, zoom-in/result, and zoom-out; zoom-out returns exactly to the original coordinate.
- [ ] Center hub remains above the frame and can start the next spin immediately.
- [ ] Result frame stays above the hub and leaves it fully visible.
- [ ] Under-hub instruction is outside the frame and stays visible.
- [ ] Game screen fits the viewport on mobile and Desktop with no scrolling or visible scrollbar.
- [ ] Home retains normal scrolling, with scrollbars hidden visually.
- [ ] Header/logo remains visible throughout the game.
- [ ] Main prompt fits from 80px down to 32px using the actual frame dimensions.
- [ ] No prompt is clipped, truncated, ellipsized, or placed in an inner scroll area.
- [ ] At 390px, verify the longest prompt in each of the six categories; ask the owner before any change if 32px still cannot fit.
- [ ] Winner wedge remains readable and a subtle 360-degree amber rim glow is visible.

---

## 16. Owner-approved image-reference result presentation — 2026-12-17

This revision supersedes earlier result-card, zoom-out, wheel-clipping, and game-header details where they conflict with the owner's seven answers and supplied screenshot. Group-only scope, category order, existing randomization, and the one-center-control game interaction remain protected.

### 16.1 Reference scope

- Use the supplied screenshot as the visual reference for the **winner/result screen only**. The idle/full-wheel screen keeps its existing game composition.
- Keep the persistent game header visible above the wheel.
- The game header contains a back-arrow control on the left, the 1Z brand tile and `1ZWonglaoGame` wordmark with `GROUP ROULETTE` subtitle in the center, and a `?` help control on the right.
- The back arrow returns to Home. The `?` control opens the existing Wheel Rules dialog; do not create a second rules system.

### 16.2 Result-card content model

- The result card has three ordered text layers: a short card title, an optional condition/context line, and the main action.
- Add `title`, optional `condition`, and `action` to every existing Group card. The `prompt` field remains as an unchanged source copy for owner review and regression checking.
- The title is a concise label that names the existing prompt's topic. It must not add a new game rule or outcome.
- The condition and action must be supported by the original prompt text. Split only where the source wording allows a clear semantic separation. Do not invent a missing condition.
- Where a prompt has no clear separate condition, omit that line and show the complete original instruction in the action layer.
- The main action starts at 80px and automatically reduces in 2px steps to 32px by measuring the complete content area, including title, condition, action, and hint.
- Keep every layer visible. No clipping, ellipses, inner scrolling, pagination, or truncation. If the complete card still does not fit at 32px on a 390px viewport, stop and request the owner's decision before changing the minimum or layout.

### 16.3 Frame, hint, and center hub

- Place the result frame above the center hub, leaving clear space so the hub remains fully visible and tappable.
- Put **แตะที่ว่างเพื่อกลับ** inside the lower part of the result frame, matching the supplied image reference.
- Style the center hub as a bright whisky-amber/gold circular button with a clear rim, the `1Z` mark, and **หมุนอีกครั้ง** text. The hub stays above the result frame and remains the only game control.
- Preserve the actual button hit area and immediate reroll behavior.

### 16.4 Zoom-out, wheel overflow, and clipping

- When the player taps outside the hub, the result frame and hint fade out while the wheel and hub zoom back to normal size in the same transition.
- At the end of zoom-out, clear the result and return the interaction state to `idle`. Do not re-show the previous result beneath or over the normal-size wheel.
- The wheel may extend beyond its inner layout during the zoom. Do not clip it at the square wheel-layout boundary; only the full viewport boundary clips the oversized wheel.
- Keep the game route locked to the full viewport with no page scrolling or scroll chaining. Preserve Home scrolling.

### 16.5 Winner treatment and visual priority

- Retain the wide winner light wedge and thin 360-degree amber rim glow from the previous approved revision.
- Use warm amber, whisky gold, cream, and dark charcoal/walnut. Do not introduce neon, violet, or blue.
- Keep the result text's contrast and readability stronger than decorative effects.

### 16.6 Acceptance checks

- [ ] Only the winner/result screen adopts the supplied image-reference composition; the full-wheel/idle screen remains unchanged.
- [ ] Back arrow returns Home and `?` opens the existing rules dialog.
- [ ] Each of the 72 cards has a concise title and a distinct action; condition is optional and omitted where unsupported.
- [ ] All original `prompt` strings remain unchanged.
- [ ] Condition and action strings are supported by the original prompt; no new rule or outcome is invented.
- [ ] Main action fits from 80px down to 32px using the whole result-content box as the measured area.
- [ ] The hint appears inside the lower part of the result frame.
- [ ] Gold center hub is visible, above the frame, and tappable.
- [ ] Zoom-out fades the frame/hint concurrently with wheel/hub shrink, then clears the result to idle.
- [ ] Oversized wheel is clipped only at the viewport edge, not at the inner game layout.
- [ ] The six longest original prompts and card `w-08` are checked at 390px. Any card still overflowing at 32px must be reported to the owner before further design changes.
- [ ] Unit Tests, Biome, and TypeScript/Vite build pass. Owner-device iPhone and Desktop UAT remains required.



---

## 17. Owner-confirmed centered-wheel and result-layout UAT revision — 2026-12-17

This owner-confirmed revision supersedes any conflicting visual/header/hint positioning introduced by Section 16. It does not supersede the protected randomization, wheel-category, card-data, or single-center-control behavior.

### 17.1 Locked game header

- Use the same Wonglao brand control as the approved Home header: the Wonglao logo/mark and the wordmark **Wonglao / GAME**.
- On the wheel screen, the header contains only this brand control. Hide the Home tagline.
- Do not show a Back arrow, a Rules button, a 1Z-only tile, the `1ZWonglaoGame` title, or the `GROUP ROULETTE` subtitle.
- Tapping the Wonglao logo/wordmark returns to Home when no wheel animation is active.
- Rules remain available from Home only.
- All visible header and control styling uses the warm walnut/brown, whisky-amber, gold, and cream palette. Do not use navy, violet, or blue.

### 17.2 True viewport center anchor

- The wheel center is anchored at **50% of the actual viewport height** and 50% of its width, using viewport coordinates rather than the content area below the header.
- Keep this exact anchor during idle, spin, winner flash, zoom-in, result display, reroll, and zoom-out. Do not move the wheel center toward the bottom as part of the reveal.
- Apply wheel zoom around the fixed center anchor. The wheel and its rim may extend beyond the viewport; the viewport is the clipping boundary.
- The center hub remains on the same 50% viewport anchor and must not scale with the oversized wheel.

### 17.3 Result frame and text hierarchy

- Place the result frame above the center hub, with a clear physical gap. Do not let the frame cover or collide with the hub.
- Frame height is content-driven. No fixed 800px height or oversized empty area is permitted.
- Inside the frame, render in this order: category/title, optional condition/context, then the main action.
- The category is visually smaller than the main action. Keep these as separate blocks with deliberate spacing; never overlap or layer one text over another.
- The return hint **แตะที่ว่างเพื่อกลับ** is a separate row immediately below the frame and outside its border. It must not overlap the card, text, hub, or wheel decoration.
- All text must remain fully visible. No clipping, ellipses, truncation, hidden overflow, or inner scroll area.
- Main action font size is capped at 64px and may step down to a hard minimum of 32px. Never reduce below 32px.
- When a card does not fit at 32px, first adjust available layout space, internal padding, and spacing without reducing the font below 32px or altering card wording. If it still does not fit, stop and report the card ID and its full title, optional condition, and action to the owner for a decision.
- The frame is limited to a maximum width of 430px on Desktop and retains a 24px nominal side gutter on the 390px iPhone UAT viewport.

### 17.4 Center hub and pointer visibility

- During result display, the center hub remains visible and is the only spin/reroll control. Use an approximately 92px diameter result-state hub (within the approved 88–96px range), sized so the 1Z mark and **หมุนอีกครั้ง** label remain legible and inside the circle.
- The hub remains tappable throughout the stable result state. Tapping it starts the next spin immediately.
- Render exactly one **หมุนอีกครั้ง** label. Do not apply duplicate text shadows or stacked effects that make the label appear doubled.
- The pointer is visible during a spin, including a reroll from the zoomed result state. Hide it throughout the winner reveal/result/zoom-out display, then show it again after returning to the normal wheel state.
- Preserve the existing single-center-control interaction and ignore repeated taps during active animation.

### 17.5 UAT acceptance

- [ ] The wheel header shows only the Wonglao logo/mark and **Wonglao / GAME**, with no tagline, Back, Rules, 1Z tile, or GROUP ROULETTE subtitle.
- [ ] Wheel center remains exactly at 50% viewport height and width through all animation and result states.
- [ ] Result frame is above the 92px hub with a clear gap and no overlap.
- [ ] Frame height follows content; it has no fixed 800px height or excessive empty area.
- [ ] Title, optional condition, and action appear as separate rows in the approved order.
- [ ] Hint appears as a separate row below and outside the frame.
- [ ] Main action remains between 32px and 64px. If 32px still cannot fit, the owner receives the full card text and no truncation occurs.
- [ ] Center hub remains visible and tappable during result, contains one clear reroll label, and does not scale with the zoomed wheel.
- [ ] Pointer is visible while spinning (including reroll) and hidden during reveal/result/zoom-out.
- [ ] iPhone 390px and Desktop are checked by the owner. Desktop result frame maximum width is 430px.
- [ ] Existing wheel categories, order, icons, card prompts, draw history, randomization, and single-center-control behavior are unchanged.
- [ ] Unit Tests, Biome, and TypeScript/Vite production build pass. CI success is not a substitute for owner-device visual UAT.

---

## 18. Owner UAT correction — high-visibility winner spotlight and text-fit recovery — 2026-12-17

This revision supersedes conflicting winner/result presentation details in Sections 16 and 17. It retains the approved Wonglao-only wheel header, 50% viewport center, 92px center control, single-control reroll flow, pointer visibility by phase, and 32px hard minimum.

### 18.1 Winning segment spotlight

- During the zoomed winner/result state, make the winning segment unmistakable:
  - Apply a bright whisky-amber/cream radial gradient that begins near the center hub and strengthens toward the selected segment's outer rim.
  - Draw a bright, clearly defined outline around the entire winning segment, with a restrained amber/cream glow.
  - Re-render the winning category icon above the spotlight fill and outline so it cannot be hidden by the overlay. Keep it inside the visible portion of the winning wedge, positioned between the result frame and hub. The icon should appear approximately 64–80px on screen at the approved zoom scale.
  - Dim every non-winning segment to approximately 30% opacity while the winner spotlight is active.
- Remove the spotlight/dimming when a new spin begins. The wheel's spin, category selection, category order, and draw history remain unchanged.

### 18.2 Result frame and text measurement

- Keep the result frame above the visible winner icon and reserve a clear wedge of space between the frame and the center hub for the icon.
- Use a measured, bounded result-layout region based on the available space above the winner icon. The measurement container must have a real, definite height; a max-height on an auto-sized container is not sufficient.
- The visible bordered frame remains content-sized: it grows only to contain its title, optional condition, and complete action, subject to the available result region. Do not use a fixed 800px height or leave unnecessary empty space.
- Fit the action by checking the rendered frame, content area, and action paragraph dimensions. Start at 64px and reduce to 32px in 2px steps only when actual content overflows. Never shrink below 32px, truncate, clip, ellipsize, or put text into an inner scroll area.
- If a card still does not fit at 32px, adjust available spacing/padding/layout first. If it still cannot fit, report its card ID, complete title, condition (or none), and full action for the owner's decision.
- Preserve the 430px maximum result width on Desktop and the 24px nominal side gutter at the 390px reference width.

### 18.3 Center hub and return hint

- Keep the same 92px center hub fixed at 50% viewport width/height. It must stay above the wheel and result frame, visible, sharp, and tappable throughout the stable result display.
- Retain one single center button and immediate reroll from the result state. The hub must not inherit the wheel's zoom scale, blur, filters, or decorative spotlight overlay; its button hit area must continue receiving pointer input.
- Use the current Wonglao brand mark instead of the old 1Z text mark. Keep **หมุนอีกครั้ง** as one clear label at a minimum of 16px, without duplicated text or shadows.
- Move **แตะที่ว่างเพื่อกลับ** to a separate dark-background row below the hub, outside the amber wedge. Use at least 14px type with high-contrast cream text and no overlapping text/effects. The hint itself must not intercept the center-button or background interactions.

### 18.4 Header, viewport clipping, and continuous background

- Keep the Wonglao / GAME header above all wheel layers. The enlarged amber rim and spotlight must never overlap the logo or the divider under it.
- Clip the enlarged wheel at the full viewport boundary only. The wheel/game overlay and the surrounding viewport must use a continuous matching walnut background; no visible square layer edge or color seam may appear at the right or bottom viewport boundary.
- Preserve full-screen scroll lock on the wheel route and normal Home scrolling.

### 18.5 Card wording and Thai line breaks

- Card w-01 has no independently specified condition. Display its entire original sentence as the action: **เลือกหัวข้อหนึ่งเรื่อง แล้วให้ทุกคนพูดคำตอบสั้น ๆ พร้อมกัน เช่น ทริปในฝันหรือของกินที่ขาดไม่ได้**.
- Do not split a single sentence into a fabricated condition and action. If a card has no explicit condition field, display the entire action as one content layer.
- Keep Thai mai-yamok **ๆ** attached to the immediately preceding word (for example, **สั้น ๆ**) when wrapping lines. Numeric hyphen sequences such as 1-2-3 must also remain together. The renderer must preserve the exact original source text.

### 18.6 UAT acceptance — iPhone 17 Pro Max

- [ ] The selected segment is clearly visible from the hub to the outer rim; its full outline is bright and its icon is visible in the exposed wedge, approximately 64–80px on screen.
- [ ] All non-winning segments are dimmed to approximately 25–35% while the spotlight is active.
- [ ] The result frame ends above the winner icon; the icon is not covered by the frame or center hub.
- [ ] The bounded fit area has a definite measured height; action sizing works from 64px down to 32px with the full title/condition/action accounted for.
- [ ] The bordered result frame grows with actual content and has no excess fixed height.
- [ ] The 92px Wonglao hub remains sharp, above all effects, and can immediately reroll; its label is at least 16px and appears once.
- [ ] The return hint is a separate dark row below the hub, at least 14px, readable, and does not overlap the spotlight.
- [ ] Header/logo/divider remains above the wheel; no square overlay seam is visible at the viewport edges.
- [ ] The w-01 action remains the complete original sentence with no condition row.
- [ ] Thai **ๆ** remains attached to its preceding word on all wrapped result text; numeric hyphen groups remain together.
- [ ] The original 72 prompts, category order, random selection, draw history, and single-center-control reroll behavior remain unchanged.
- [ ] Owner UAT is performed on iPhone 17 Pro Max (390px screenshot width) and Desktop. CI success alone is not visual acceptance.

---

## 19. Owner-confirmed grouped zoom, viewport Y positions, and sequential return — 2026-12-17

This revision supersedes conflicting zoom scale, center-control grouping, winner-icon placement, result-frame/hint, and zoom-out timing details in Sections 16–18. It keeps the 50% viewport center, persistent Wonglao header, 72 original prompts, category order, draw history, random selection, and the single center-control interaction unchanged.

### 19.1 One shared transform group

- Use exactly one transform group for the wheel, pointer, center button, and separate winner-icon overlay. The horizontal centre remains at 50vw; the vertical centre is anchored to the Visual Viewport.
- The persistent header and result frame remain outside the transform group and must never scale, blur, shift, or rotate with the wheel.
- The values **53%** and **78%** are the wheel centre's vertical position (Y) relative to the Visual Viewport, not scale values. Before spin and after zoom-out use Y=53%; reveal/result uses Y=78%.
- Normal transform scale is **1.0**. Reveal/result transform scale is **1.4716981132**. Position and scale are independent properties.
- The complete visible outer rim in the normal state is **76vw**, subject to the approved 420px desktop and 304px short-viewport caps. The group canvas compensates for the SVG outer-rim/viewBox ratio.
- The center button finishes at approximately **96px** in the result state. Counter-scale the button and its mark/label so the displayed button remains 96px and the logo / **หมุนอีกครั้ง** text remain sharp.

### 19.2 Winner icon overlay and stable wheel icon coordinates

- Keep every original category icon at the same equal-radius position, centered in its own wheel segment. Do not move the selected in-wheel icon toward the hub or mutate its normal coordinate.
- During winner reveal, display a second copy of the selected icon as a temporary overlay in the exposed winning wedge between the result frame and the center button.
- The temporary copy follows the wheel's final rotation and the shared transform group. It is removed after zoom-out; it must not alter the original wheel icon.
- After zoom-out, the selected icon in the wheel must be centered in its segment exactly like the other five icons. Compare the idle wheel before the spin with the wheel after zoom-out.

### 19.3 One readable result frame

- Use one bordered result frame containing, in this order: category/title → condition (only when a genuinely distinct condition exists) → complete action → **แตะที่ว่างเพื่อกลับ**.
- Keep the hint as a small final line in normal document flow inside the same frame. Do not absolutely position it or let it overlap the action.
- Use a dark frame background at approximately **88% opacity** (approved range 85–90%) so text remains readable while a little of the winner light is visible behind it.
- Keep the exposed winner wedge between the lower frame edge and center button bright, sharply outlined, and clear.

### 19.4 Strictly sequential zoom-out and touch lock

- On a background tap, first fade the complete result content and in-frame hint to zero opacity while the wheel remains at Y=78% and scale1.4717. Keep the separate winner overlay bright during this frame fade.
- Only after that fade completes may the transform group move from Y=78% to Y=53% and scale from1.4717 to1.0. The result fade and wheel position/scale transitions must never overlap.
- Lock all game-surface input during both the fade and zoom-out phases. Ignore repeated taps and do not start another spin until the normal state has returned.
- Restore the normal in-wheel winner icon, pointer, and idle instruction only after the 53% transform has completed and the game returns to idle.
- Reduced-motion mode must still complete both state transitions without leaving the game locked.

### 19.5 Acceptance checklist

- [ ] Before spin and after zoom-out, the wheel centre is at Y=53% of the viewport, normal transform scale is 1.0, and the visible outer rim is 76vw (subject to the approved desktop/short-viewport caps).
- [ ] Winner reveal/result moves the wheel centre to Y=78% of the viewport and uses transform scale 1.4716981132; the header and result frame remain outside the transform group.
- [ ] Wheel, pointer, center button, and temporary winner icon share one centered transform group.
- [ ] Center button displays at approximately 96px, with a sharp Wonglao mark and reroll label.
- [ ] Temporary winner icon appears in the exposed wedge between frame and hub.
- [ ] The six original wheel icons remain at equal-radius centered positions; compare before-spin and after-zoom-out screenshots.
- [ ] Category/title, optional condition, action, and return hint are all inside one frame in the required order.
- [ ] Frame opacity is 85–90%; exposed winner light remains clear below it.
- [ ] Result text and hint fully fade before the wheel begins shrinking from 78% to 53%.
- [ ] Taps are ignored throughout fade and zoom-out; the visible result group and all decorative/hidden overlays use pointer-events:none so the single centre button remains the only hub hit target; reroll returns only when the normal state is restored.
- [ ] Pointer, original winner icon, and idle instruction are restored after the zoom-out transition completes.
- [ ] Existing 72 cards, prompts, category order, randomization, draw history, and one-button reroll behavior are unchanged.
- [ ] Unit tests, Biome, and TypeScript/Vite build pass. Owner visual UAT remains required on iPhone 390px and Desktop.

---

## 20. Owner-confirmed iPhone Safari wheel alignment and viewport geometry — 2026-12-17

This section supersedes conflicting wheel-centre position, normal-wheel diameter, transform-scale, center-control, and winner-overlay details in Sections 16–19. It preserves the approved single result frame, 88% dark frame background, bright winner wedge, category order, card text, random selection, draw history, and sequential fade-before-zoom-out behavior.

### 20.1 Viewport centre position is independent of zoom scale

- The percentages **53%** and **78%** are the vertical position of the wheel's centre relative to the viewport height. They are not transform-scale values.
- Before spinning and after zoom-out, the wheel centre must be at **Y = 53dvh**.
- During winner reveal and result display, the wheel centre must move to **Y = 78dvh**.
- Moving from 53dvh to 78dvh and zooming the wheel are independent changes. The result frame and persistent header stay outside the wheel transform group.
- Normal wheel transform scale is **1.0**. Result transform scale is **1.4716981132**, preserving the former reveal-to-normal zoom ratio (0.78 ÷ 0.53) while no longer using the percentages as scale values.
- On background tap, fade the whole result frame and hint completely while the wheel remains at Y=78dvh and result scale. Only after the fade ends may the wheel move to Y=53dvh and return to scale1.0. Keep all game-surface input locked through both transitions.

### 20.2 Normal wheel diameter

- Match the owner's 10:44 accepted visual reference: the complete visible outer rim is **76% of the CSS viewport width**.
- Expected visible rim diameter:
  - 390px viewport: **296.4px** (approximately 296px).
  - 440px viewport: **334.4px**.
- Calculate the visible outer rim, not only the SVG square viewBox. The wheel SVG's outer circle has a 348/360 viewBox diameter ratio; compensate for this when sizing the transform group.
- Desktop retains the existing maximum visible diameter of 420px. Short viewports retain a 304px maximum visible diameter.
- Before spin and after zoom-out must have identical visible wheel diameter and icon placement.

### 20.3 One HTML button for both the hub image and touch target

- Use one HTML `<button>` element as both the visible center control and the actual hit target. Do not put the button inside a separate transformed center-anchor wrapper.
- Position this button directly at the centre of the same transform group as the SVG wheel using 50%/50% and `translate(-50%, -50%)`. The centre must align with the SVG centre ring on WebKit and Safari.
- The button's visible centre and SVG hub-ring centre must be no more than **1 CSS pixel** apart in the idle, result, and post-zoom-out states.
- The physical hit area must be at least **52×52 CSS pixels**. The same button must be returned by `document.elementFromPoint()` at the centre of the hub ring.
- Hidden visual layers, pointers, icon overlays, and decorative descendants must not intercept touch input; use `pointer-events: none` where appropriate. Keep the actual button's hit area interactive.

### 20.4 Winner overlay clearance

- Keep all six original SVG category icons at their existing equal-radius wheel coordinates. Do not move the winning category's original icon.
- During result display, render a second selected-category icon as a separate overlay at the centre of the exposed winner wedge. The overlay follows the common transform and final rotation.
- The overlay must remain at least **8 CSS pixels** clear of both the result frame and the centre button. If a long card reduces the available area, shrink the overlay first. Never allow it to cover or touch the centre button.
- After zoom-out, remove the temporary overlay and restore the original selected wheel icon at exactly the same equal-radius location as the other five icons.

### 20.5 Playwright WebKit regression coverage

- Add Playwright E2E tests using WebKit for:
  - iPhone 15 Pro profile.
  - iPhone 16 Pro profile.
  - iPhone 17 Pro Max profile with explicit **440×956 CSS viewport**.
- Test the button/ring centre delta (≤1px), hit-target result from `elementFromPoint`, the ≥52px touch area, 53%/78%/53% vertical centre positions (±1 percentage point), normal rim diameter (76vw ±1%), result zoom ratio, original icon coordinate stability, winner overlay clearance, touch lock, and strictly sequential fade-then-zoom-out.
- Install only the WebKit browser in CI. Keep the new WebKit workflow separate from deployment workflows; run unit tests, browser tests, and production build only. It must not be a required dependency of GitHub Pages deployment.
- Playwright WebKit is a WebKit browser build and is not the real Safari application on iOS 27.3. It is an automated regression guard, not a replacement for the owner's final iPhone 17 Pro Max UAT.

### 20.6 Acceptance checklist

- [ ] Before spin and after zoom-out, centre Y = 53% ±1% and visible outer rim diameter = 76vw ±1%.
- [ ] During result, centre Y = 78% ±1% and the wheel uses the preserved 1.4717 reveal-to-normal zoom ratio.
- [ ] Center HTML button and SVG hub ring centres differ by ≤1 CSS px in all three stable states.
- [ ] The hub centre hit test resolves to the same button; touch area is at least 52×52 CSS px.
- [ ] Winner overlay has at least 8px clearance from both frame and button; long content shrinks the overlay before reducing clearance.
- [ ] Original six icon coordinates are unchanged and the selected icon returns to the original equal-radius position after zoom-out.
- [ ] Complete result frame and hint fade before the shared wheel group moves/scales out; no input is accepted during fade or zoom-out.
- [ ] WebKit profiles for iPhone 15 Pro, iPhone 16 Pro, and iPhone 17 Pro Max 440×956 pass the automated geometry and interaction checks.
- [ ] Separate WebKit workflow does not gate or alter GitHub Pages deployment.
- [ ] Owner completes final visual UAT on the physical iPhone 17 Pro Max running iOS 27.3 and Desktop. Playwright WebKit success alone is not physical Safari acceptance.


---

## 21. WebKit regression verification result — 2026-12-17

This verification update supersedes earlier pending/partial WebKit test notes in Section 20.

- Latest fully successful pre-cleanup verification commit: `9c32e4dc1b814b515b1349c3841cbfc33723a4a5`.
- Quality Checks run #182 passed: Unit Tests, Biome, and production Build.
- Wheel WebKit Checks run #55 passed: unit tests, Playwright WebKit E2E, and production Build. The same single E2E scenario passed on all three projects: iPhone 15 Pro, iPhone 16 Pro, and iPhone 17 Pro Max with explicit 440×956 viewport.
- The later cleanup commit removes only temporary Playwright `console.log` diagnostics. Its CI rerun is the final source of truth for the branch tip.

### Additional root causes confirmed and corrected

1. **iOS Safari visual viewport differs from `dvh` in short-height profiles.** The earlier `53dvh` fallback could yield a centre position slightly outside the 53% tolerance. The runtime now synchronises normal/reveal Y anchors from `window.visualViewport.height` and `offsetTop`, with `innerHeight` fallback. Playwright then confirmed the final 53% position after zoom-out across the device profiles.
2. **WebKit can emit top/transform transition events before the final rendered position is settled.** Merely switching the reducer to `idle` on the first pair of `transitionend` events could unlock input while top/transform were still active. The component now polls the wheel group on animation frames and only dispatches the phase completion after no top/transform transitions are running and both computed top and transform scale are at their expected targets. A bounded safety timeout remains as a recovery path.
3. **Visible result frame could intercept the centre button hit test.** The result group was in a separate stacking context; its visible state used `pointer-events:auto`, allowing its transparent box to take hit tests over the centre button. The visible frame is now presentation-only with `pointer-events:none`. It remains visually unchanged while pointer events pass through to the one HTML centre button or the game surface. The final WebKit run passed centre hit testing during result display.
4. **SVG bounding boxes can include visual effects and misstate the true rim diameter.** E2E sizing uses SVG `getBBox()` combined with `getScreenCTM()` rather than `getBoundingClientRect()` of the outer circle. Transform ratio is likewise measured from the SVG screen matrix.
5. **Reduced-motion emulation and the iOS edge gesture region can make headless transition checks non-deterministic.** The WebKit projects explicitly use `reducedMotion: "no-preference"`; the background tap uses a clear point inside the viewport away from the bottom home-indicator gesture area. Result fade-out is a 220ms keyframe from opacity 1 to 0, and the component waits for `animationend` before wheel zoom-out.
6. **Playwright WebKit binary installation is cacheable.** CI installs WebKit only (not Chromium/Firefox), stores `~/.cache/ms-playwright` in the Actions cache, and does not modify or gate the existing GitHub Pages deployment workflow.

The tests validate a Playwright WebKit build. They do not constitute native Safari validation on iOS 27.3; physical iPhone 17 Pro Max UAT and desktop visual UAT remain owner acceptance steps.


---

## 22. Center hub content stability during zoom-out — 2026-12-17

### Owner-confirmed scope

- The visible center button circle remains centered and is not the source of the reported movement.
- The issue occurs after the owner taps blank space to dismiss the result and the wheel begins zooming out.
- The affected elements are the Wonglao mark and the "หมุนอีกครั้ง" label inside the center button.
- Supported verification targets: physical iPhone 17 Pro Max Safari and Desktop emulation.

### Required behavior

- Keep the existing shared transform group, center HTML button, touch target, and center alignment unchanged.
- Shrink the visible hub smoothly from 96px to 62px over the same 520ms zoom-out transition.
- Keep the on-screen logo dimensions, label dimensions, and spacing visually constant throughout the zoom-out. They must not jump, enlarge, or shift relative to the hub.
- Remove the result logo and label only after the zoom-out finishes, preserving the existing idle-state appearance.
- Preserve the wheel position, scale endpoints, wheel diameter, winner, result card, fade sequence, and spin-again behavior.

### Implementation and regression guard

- Register the interpolated scale and hub-size custom properties so browsers can animate their numeric values instead of switching them immediately.
- Animate the compensation scale and visible hub size using the same duration and easing as the wheel's zoom transform.
- Extend transition-settlement checks to wait for the top position, interpolated scale, and hub-size transitions to finish.
- Playwright WebKit E2E must sample multiple rendered frames during zoom-out and verify monotonic hub shrink, stable logo/label dimensions and spacing, and center alignment across the iPhone 15 Pro, iPhone 16 Pro, iPhone 17 Pro Max (440×956), and Desktop 1366×768 profiles. Physical Safari and Desktop UAT remain required; WebKit automation does not replace the real-device check.


---

## 23. Owner-approved Result Card Fit and iOS Safari validation — 2026-12-17

### Owner decisions

- The visual defect reproduces in both Safari browser mode and the installed Add to Home Screen/PWA mode.
- Expand the result frame into the real available area first; only then reduce the Action font from 64px toward 32px in 2px steps.
- The result frame may extend downward until the safe boundary before the selected Winner Icon and center control. Maintain at least 8 CSS px clearance from the Winner Icon, center control, persistent header, and viewport safe edge.
- Never truncate, paraphrase, clip, or hide source text. Never reduce Action text below 32px. If a card does not fit at 32px after the frame uses its full safe area, mark it as a failure and report its Card ID for owner decision.
- Validate all 72 Group cards at exactly 390×844, 440×956, and 360×640 CSS viewport sizes: 216 total cases.
- Produce a row for each Card ID and viewport with grapheme character count (title + optional condition + action), fitted font size, clearance measurements, and PASS/FAIL result.

### Implementation requirements

- Calculate the result frame top from the live persistent-header boundary, and calculate its bottom from the live transformed Winner Icon and center-button bounds rather than a fixed 50dvh cutoff.
- Recalculate on result-phase changes, ResizeObserver notifications, font readiness, window resize, and Visual Viewport resize/scroll.
- Measure rendered text line rectangles against the result frame's content box; scroll dimensions alone are insufficient to establish visible fit in WebKit.
- Keep deterministic card selection behind Vite development mode only. Production random selection and session history remain unchanged.
- Use dedicated WebKit projects for the three exact requested viewport sizes. Keep the existing wheel geometry / interaction E2E profiles separate.
- Upload the CSV reports as a GitHub Actions artifact, including reports from a failing run.

### Acceptance

- All 216 card/viewport cases must pass before this correction can be marked complete.
- Every source string must match exactly in the result DOM.
- Action font is always an even value from 64px down to 32px.
- The result frame and all text remain inside their measured safe bounds, without text-block overlap and with at least 8px clearance from the Winner Icon, center control, header, and viewport safe edge.
- If any row fails at 32px, do not adjust the source card or bypass the test. Stop and send the affected Card IDs and reports to the owner.
- CI and Playwright WebKit do not replace the owner's final physical-device checks in Safari and installed PWA mode.
