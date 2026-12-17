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


## 2026-12-16 — Owner UAT interaction correction: center-hub-only wheel

### UAT report

Owner tested the wheel on iPhone Safari at 390px and reported that the interaction was not accepted because the screen exposed separate controls that should not exist:

1. The large amber **หมุนวัดดวง** button.
2. The **ดูกติกา** button.
3. The upper **กลับหน้าหลัก** arrow.
4. The **หมุนอีกครั้ง** button after a result.

The owner specified that the wheel itself must be the sole game controller: tap the center circle to spin; the winner flashes and the view zooms toward that slot; after the result, tap the center circle to spin again, or tap elsewhere to zoom out.

### Root causes identified in the previous implementation

1. **Game actions were separated from the wheel.** The React screen rendered a primary spin button and a second Spin Again action in a bottom controls region. The wheel center was only decorative SVG circles and had no interaction handler.
2. **The existing second-round state machine forced an unwanted zoom-out.** `REQUEST_NEXT` changed the phase to `zoomOut` and held the next spin in `pendingSpin`; the next rotation was applied only after zoom-out completed. This prevented the owner from starting another spin directly from the center hub while zoomed.
3. **The zoom was too subtle and did not retain the center control as an explicit interaction target.** The stage only scaled to 1.045 and the hub was not independently clickable.
4. **Rules were mounted inside the wheel screen.** The Rules button and dialog lived alongside the wheel controls instead of being accessible before entering the game from Home.
5. **Navigation used an in-page Back arrow/button.** This contradicted the requested wheel-only control surface and did not provide the requested brand-logo or left-edge gesture navigation.
6. **The secondary header tagline remained visible on the wheel screen.** The owner requested only the Wonglao brand logo/wordmark there.

### Resolution implemented

1. Extracted the wheel interaction reducer into `src/game/wheelInteraction.ts` so the interaction transitions can be unit-tested separately from the visual component.
2. Removed the spin, Spin Again, Rules, and Back controls from the wheel screen. Added a center overlay button whose dimensions match the visible SVG hub (17.22% of the wheel stage, corresponding to the 62/360 viewBox circle); its hit area scales with the wheel and remains centered during zoom.
3. Made the center hub the only game input. A tap starts a spin from the idle state and from either result state.
4. Reworked next-round behavior so a center-hub tap while zoomed starts spinning immediately and preserves the zoomed composition. After the next flash, the new card is revealed without requiring an extra zoom-out/zoom-in cycle.
5. Made taps outside the center hub on a zoomed result request zoom-out. The result card remains rendered through the zoom-out and in the normal-size result state until the next spin begins.
6. Ignored wheel-surface input during spinning, flashing, zoom-in, and zoom-out. Inputs are not queued and cannot cancel the animation.
7. Added the small **แตะกลางวงล้อเพื่อสุ่ม** helper below the wheel and a subtle center-hub breathing cue while the hub is available.
8. Moved rules access to the Home screen before game entry. Updated rule copy to instruct players to tap the center circle.
9. Removed the wheel-screen Back arrow and bottom actions. The brand logo/wordmark returns home; a left-edge horizontal swipe returns home only when no animation is active. The logo is also disabled during wheel animation so the all-taps-blocked rule is consistent.
10. Hid the secondary header tagline on the wheel screen while retaining the Wonglao brand logo/wordmark.
11. Updated Reduced Motion so the random category and matching card still resolve immediately with no wheel spin, flash, or zoom. The result uses the normal wheel scale.

### Automated coverage added

- Added reducer coverage for tapping elsewhere to zoom out while keeping the result card.
- Added reducer coverage for immediate next spin from the zoomed result state.
- Added coverage that duplicate spin/zoom actions are ignored during animation.
- Added coverage that Reduced Motion skips all three motion stages but still returns a valid result.
- Existing 1,000-round category/card consistency and wheel-target alignment tests remain unchanged.
- `src/data/wheelContent.ts` was not changed; the approved six Group categories and 72 cards remain intact.

### Verification status

Automated tests, Biome checks, production build, and GitHub Actions must pass on the new feature branch before the owner begins the next device UAT. Real iPhone Safari 390px validation is still required; a passing build is not evidence of physical-device UAT.

### Change control

- Base: `feature/phase-2-playable-wheel` at `b5f3041e4144ed00b593a777d38ca61f06a1b59e`.
- Working branch: `feature/phase-2-wheel-center-control`.
- `main` was not modified and no merge or PR was created.


### CI correction — Biome lint and formatter feedback

**Initial result:** Run 58 passed dependency installation and all 6 unit tests, then failed at Biome. The production build was skipped by the workflow after the failed check.

**Findings from the CI log:**
- Import order and line formatting did not match the repository's Biome 2.6.11 configuration.
- The brand navigation element had become an anchor with conditional cancellation; the accessibility rule requires a button for this action.
- The wheel surface used a click handler without a keyboard counterpart.

**Resolution:**
- Applied the exact import and formatter changes requested by Biome.
- Converted the brand navigation control to a native button, retaining its disabled state during wheel animations.
- Added an Escape-key route for keyboard zoom-out without inserting the non-interactive wheel section into the tab order.
- Kept the center-hub hit target at the same dimensions as the visible center circle.
- Clipped horizontal spill from the enlarged wheel on narrow mobile viewports without changing the center-hub alignment.

**Verification:** A fresh CI run is required after this correction. Do not begin owner device UAT until Unit Tests, Biome, and production build all pass.


### Final Biome formatting cleanup

Run 60 confirmed the unit tests and accessibility rules passed. Biome identified only two remaining JSX callback line wraps in `src/App.tsx`; both callbacks were rewritten to the exact formatter output. A new workflow run is required to confirm the complete CI pipeline.


### Owner-approved immersive result reveal — 2026-12-16

**Approved decisions**

- The new presentation is Group-only. Duo remains out of scope and no Duo cards are to be added.
- The existing full-wheel view, icons, category selection, card randomization, and 72 prompts are protected.
- Result typography uses an adaptive size from 80px down to 32px. It may wrap naturally but must never be truncated, clipped, or hidden.
- The existing center hub remains the only game control. In the result state it carries the Wonglao mark and **หมุนอีกครั้ง**, with a minimum 52px hit area.
- The brand logo is the primary Home navigation. The left-edge gesture is a secondary fallback only in standalone display mode because iOS Safari uses the same screen edge for its native Back gesture.

**Findings before implementation**

1. The former result layout placed a small card below the wheel. That layout did not satisfy the newly approved full-screen reveal where the winning wedge, result frame, and bottom-center hub form one composition.
2. The live content file contains 6 categories × 12 cards. Every card currently has only `id` and `prompt`; there are no explicit condition/action fields. Splitting Thai sentences at punctuation or guessing semantic roles would silently rewrite the deck and could change the meaning.
3. The previous Reduced Motion state showed a normal-scale result. The new approved presentation asks for the result screen directly; therefore the final immersive composition is now shown statically without spin/flash/zoom transitions when Reduced Motion is enabled.

**Implementation**

- Added a presentation adapter that returns the original prompt unchanged when no explicit condition/action values exist. It emits the condition line only when the source card explicitly provides a non-empty condition.
- Added the amber radial spotlight over the winning sector and dimmed the non-winning sectors only in the immersive state. The full-wheel/idle view is unchanged.
- Moved the zoomed wheel's visual center to the bottom-center of the viewport and retained the visible rim as an upper amber arc.
- Positioned the result frame above the light wedge with a dark approximately 92%-opaque surface, amber border, text shadow, and a dedicated muted helper line.
- Added a measured font-fit pass that starts at 80px and reduces in 2px steps to 32px based on the prompt's rendered height. Text remains naturally wrappable and overflow stays visible.
- Added the Wonglao mark and **หมุนอีกครั้ง** label inside the existing center-hub button. The center hit area has a 52px minimum.
- Enabled zoom-out from the static Reduced Motion result state and kept the selected result through the transition.
- Restricted the optional edge swipe to standalone display mode, leaving standard Safari navigation to iOS.

**Regression protection**

- Added tests proving every existing card's presentation action is byte-for-byte the original prompt and no condition line is created.
- Added a test for explicit condition/action fields without requiring changes to the current 72-card data.
- Extended the Reduced Motion reducer test to verify the immediate immersive result remains zoom-out capable.
- `src/data/wheelContent.ts` is not part of this change.

**Required owner device UAT**

- 390px viewport: longest prompt in each of the six categories, 32px minimum, no clipped/hidden/ellipsized text.
- Center hub hit target and spacing from the result frame.
- First spin, flash, zoom, frame fade-in, next spin directly from the hub, and blank-area zoom-out while preserving the result.
- Logo-to-Home navigation on a physical iPhone; optional swipe only in standalone mode.
- Reduced Motion: static immersive result with no animated reveal.
- Full-wheel view/icons and random selection remain unchanged.

**Verification:** automated tests, Biome, production build, and GitHub Actions are to be checked on this feature branch. Physical iPhone Safari UAT remains an owner-device check and is not inferred from CI.

### CI correction — first immersive-result commit

**CI Run 49761053613:** All 8 unit tests passed, including category/card correctness, wheel alignment, interaction-state regression checks, Reduced Motion, and preservation of all 72 original prompts. Biome stopped the pipeline before the production build.

**Root causes**
1. The newly added result-presentation import was out of Biome's required import order.
2. The prompt-fit effect captured the full result-presentation object while declaring only nested properties in its dependency list. Biome correctly flagged both the missing broad dependency and unnecessary narrow dependencies.
3. A few JSX/TypeScript lines did not match the repository formatter output.
4. Two added CSS selectors had lower specificity than existing rules, producing descending-specificity warnings.

**Correction**
- Reordered imports.
- Reduced the effect's captures to the explicit result action and optional condition values only.
- Applied exact formatter line wraps and callback parentheses.
- Scoped immersive hub selectors to the immersive wheel, preventing specificity warnings without changing the pre-spin wheel hub.
- The production build was skipped by the workflow because Biome failed; a fresh full run is required after this correction.

**Status:** pending a new CI run. No device UAT is authorized until unit tests, Biome, and production build all pass.

### Second CI correction — prompt-fit dependencies

**CI Run 49761417915:** All 8 unit tests passed. Biome import ordering, formatting, and CSS specificity checks were clean after the first correction. One remaining exhaustive-dependency diagnostic identified the optional condition value as an unused dependency of the prompt-fit effect.

**Correction:** Removed that unrelated dependency. The prompt-fit effect only depends on the action text it measures; the condition line does not change the prompt element being measured. A fresh run is required to verify Biome and continue to the production build.

**Status:** pending CI confirmation.

### Final CI confirmation — 2026-12-16

**GitHub Actions Run 64:** [Quality Checks](https://github.com/jirawat00123/WonglaoGame/actions/runs/49761562602) completed successfully on commit `f7f20c711fd4fcecf442d530415af706c8a7fcd1`.

- Dependency installation: passed.
- Wheel engine and interaction unit tests: 8 passed, 0 failed.
- Biome checks: passed.
- TypeScript and Vite production build: passed.

The follow-up prompt-fit dependency correction resolved the final Biome diagnostic. Automated verification is green. This does not replace the required manual visual and interaction UAT at 390px and on a physical iPhone.


### Owner UAT report — immersive-result layout and readability defects (2026-12-16)

**Reported defects**

1. A numeric sequence such as `1-2-3` wrapped at hyphens, displaying as `1-` / `2-3`.
2. The bottom-center logo and **หมุนอีกครั้ง** label were too small and visually crowded.
3. The winning light wedge was too faint, and the amber wheel-rim arc was missing.
4. The result frame sat too close to the left and right screen edges (approximately 8px).
5. **แตะที่ว่างเพื่อกลับ** was too small and low-contrast.
6. The enlarged wheel was left of the viewport center.
7. The helper line beneath the wheel was not sufficiently visible.
8. The wheel's result composition appeared too high, leaving excess empty space below the hub.

**Root causes identified from the current implementation**

1. The main prompt used normal browser line-breaking with `overflow-wrap: anywhere`; hyphens were valid line-break opportunities, so the `1-2-3` group could split.
2. The center mark was only 17px and its label only 6px before the parent scale transform. The combination did not establish a clear visual hierarchy inside the enlarged hub.
3. The radial spotlight gradient used stop opacities of 0.42, 0.22, and 0.04. No separate highlighted rim-arc path existed in the selected-result state.
4. The result frame width was `100vw - 32px`, providing only 16px of nominal side clearance.
5. The helper line used 14px text in the muted theme color.
6. The immersive layout changed to `display: block` while the zoomed stage set `margin: 0`, overriding the centering supplied by the normal wheel layout. The old zoom rule moved only on the Y axis and did not anchor the wheel to the viewport's horizontal center.
7. The existing under-wheel helper retained the 12px muted style, which was not strong enough on a mobile result screen and could be mistaken for missing copy.
8. The old `90svh - 392px` offset was a fixed viewport formula tied to one assumed layout height. It did not explicitly place the hub relative to the bottom safe area.

**Corrections implemented in this pass**

- Added a render-only prompt splitter that wraps digit sequences joined by hyphens in a no-break inline span. Its concatenated text is identical to the original prompt; `wheelContent.ts` is unchanged.
- Increased the hub mark to 26px, the label to 9px before wheel scaling, and the spacing between them. The same single center button remains the only game control and retains its minimum 52px target.
- Increased spotlight gradient opacity to 0.88 / 0.68 / 0.34, added a restrained glow, and drew a bright amber upper-rim arc only in the immersive winner state. The full-wheel/idle SVG remains unchanged.
- Increased result-frame side gutters from 16px to 24px.
- Increased the return hint to 16px and a brighter cream tone.
- Anchored the immersive wheel stage to `left: 50%; top: 50%` and centered it with a two-axis translate. The zoomed transform then moves the wheel hub to a bottom offset that respects the iOS safe-area inset.
- Increased the original under-wheel helper to 16px, heavier weight, and higher contrast while preserving its wording.
- Kept reveal and zoom-out motion on transform/opacity; Reduced Motion uses the same final geometry without transitions.

**Regression checks added**

- Confirm numeric hyphenated sequences remain together and the concatenated output exactly equals the original prompt.
- Confirm ordinary text and ordinary spaced hyphens are unchanged.
- Keep the existing test asserting all 72 prompt values render verbatim.
- Re-check the original wheel data SHA before handoff to confirm it was not changed.

**Required follow-up UAT**

- iPhone 390px: inspect `c-03` / `1-2-3` and all six longest category prompts.
- Confirm the frame has at least 24px clearance on each side.
- Confirm hub label/mark are distinct, readable, and do not collide.
- Confirm the wedge is clearly visible and the amber upper-rim arc is present.
- Confirm the wheel center and hub sit on the horizontal viewport center and near the bottom safe area.
- Confirm the under-wheel instruction is readable before the first spin and after zoom-out.
- Confirm the blank-area return hint is readable.
- Verify next-spin, zoom-out, and Reduced Motion behavior remains intact.

### Review correction — SVG rim CSS property

During final diff review, the newly added upper-rim SVG path used the JSX-style property name `strokeWidth` in the stylesheet. CSS requires `stroke-width`; corrected the declaration so the amber arc receives its intended 4px stroke. The next CI run must validate the corrected branch head.

### CI review — immersive UAT polish pass

**CI Run 49764323378:** all 10 unit tests passed, including the new prompt wrapping tests. Biome found import ordering, index-derived React keys, JSX/CSS formatting, and the SVG stroke declaration from the original UAT commit.

**Corrections made**
- Reordered the new helper imports to Biome's alphabetical order.
- Added deterministic segment keys derived from text offsets in the original prompt rather than using the array index.
- Applied the formatter's JSX and CSS layout.
- Corrected the upper rim line to use the valid CSS `stroke-width` property in the follow-up commit `5f5fe9b`.

A new complete CI run is required on the resulting branch HEAD.

### Second CI refinement — formatter-only cleanup

**CI Run 49764744874:** Unit Tests 10/10 passed. Biome confirmed imports, deterministic prompt segment keys, and CSS property validity were corrected. The only remaining failures were its preferred single-line formatting for the SVG rim path and the chained drop-shadow declaration.

**Correction:** Applied those exact formatter layouts. No functional behavior or card content changed. The next workflow run is the required final automated gate.


---

### Owner UAT report and corrective implementation — 2026-12-17

**Owner-approved decisions**

1. Keep the wheel geometric center at the exact same screen coordinate in full-wheel, spin/flash, zoom-in/result, and zoom-out states. Zoom only by scaling around the same center; zoom-out must return to the exact original coordinate.
2. Use layout choice C: the center hub is the only game control, remains clearly visible/tappable during result display, and is layered above the result frame. The result frame occupies only the area above the hub; the instruction sits outside the frame below the hub.
3. Lock the game route to the available 100dvh content area on mobile and Desktop. Keep the header/logo visible. Prevent page scroll and scroll chaining on the game route only. Hide visible scrollbars on every page while preserving Home scrolling.
4. Main prompt uses adaptive sizing from 80px down to 32px. Start near 80px for short text and reduce with length/available space.
5. Do not add inner scrolling, pagination, ellipses, clipping, or truncation. If the longest card still cannot fit at 32px on a 390px viewport, stop and ask the owner before changing the minimum or layout.
6. Frame must stay within the viewport area above the hub and leave the under-hub instruction and safe-area inset available. No additional controls are allowed.
7. The helper/return message stays outside the frame and below the hub; it is not placed over the prompt.
8. Use both a visible winner wedge and a thin, restrained amber glow around the full 360-degree rim. Readability takes priority over the effect.

**Defects consolidated from the owner report**

- The wheel shifted between zoom and zoom-out, then appeared to slide back to center.
- The result frame covered the center hub and prevented immediate reroll.
- The game screen scrolled, its scrollbar appeared, and the app header/logo moved out of view.
- Main prompt text exceeded its 64–80px guideline and did not scale down consistently with content length.
- Long prompts overflowed the frame and bottom of the viewport.
- The result frame height pushed the hub and bottom area out of view.
- The condition/helper lines were not visible.
- The winner wedge was obscured/faint, and the rim arc showed only small side segments.

**Root causes identified**

1. The old immersive transform changed both translation and scale; zoomed and zoom-out states used different vertical offsets.
2. The center button was nested inside a transformed wheel stacking context, while the result frame had a higher stacking level.
3. The game used document-flow min-heights and vertical pan behavior; only the zoomed state was fixed, so header and body could still scroll.
4. The prompt fitter compared against a fixed 34vh value rather than the actual result-frame and prompt dimensions.
5. The frame was positioned independently of the hub, had no reserved bottom boundary, and contained the return hint.
6. The spotlight and rim were drawn as a partial upper arc; there was no complete 360-degree rim circle.

**Corrections implemented on the dedicated feature branch**

- Anchored both the SVG wheel and a separate center-control layer to the same wheel-center position and diameter values. Zoom changes scale only; translation remains the same center alignment.
- Rendered the center button outside the wheel transform/stacking context and above the result frame.
- Changed the site shell to a 100dvh flex viewport for the game route, with a fixed header region and non-scrolling main region. Added a route-scoped document/body scroll lock and overscroll-behavior: none.
- Hid scrollbars globally using scrollbar styling only; no global overflow lock was applied to Home.
- Bounded the result frame between the top of the game area and a clearance above the scaled hub. Moved the return hint outside the frame and below the center hub; the zoomed-out helper remains below the full wheel.
- Replaced the viewport-height-only fitter with a ResizeObserver/useLayoutEffect measurement against the actual result frame and prompt. It searches from 80px to 32px and emits a development-console report for card w-01; if 32px still overflows, it warns without clipping the text.
- Changed the rim highlight to a thin, muted amber circle around all 360 degrees. Kept the wedge and opaque high-contrast result surface.

**Protected scope**

- src/data/wheelContent.ts unchanged (72 cards, 6 Group categories; SHA f378d3ffe630cc2753dbee46e95842a4f99f04a2).
- wheelEngine.ts and wheelInteraction.ts unchanged.
- No Duo content, new controls, category changes, icon changes, or randomization changes.
- main remains untouched; no PR or merge is created.

**Longest current prompts (character counts)**

- Questions: q-12 — 65 characters.
- Dare: d-01 — 58 characters.
- Guess: g-07 — 77 characters.
- Vote: v-01 — 69 characters.
- Challenge: c-03 — 73 characters.
- Wildcard: w-01 — 95 characters (longest overall).

The actual rendered font size for w-01 depends on the browser Thai font metrics and physical viewport height. The runtime logs its exact measured px size and fit status at 390px. If the diagnostic says NEEDS OWNER REVIEW at 32px, do not alter the floor or introduce scrolling; return to the owner for a design decision.

**Verification status**

- Regression coverage is added for exactly six categories, 72 cards, and the longest prompt IDs/character counts.
- Unit tests, Biome, TypeScript/Vite build, and GitHub Actions must pass on this branch before device UAT.
- Physical iPhone Safari and Desktop viewport UAT remain owner-device checks. A successful CI run is not evidence of physical-device visual acceptance.


---

### CI correction — UAT layout revision formatting and selector specificity — 2026-12-17

**CI Run 74:** Unit Tests passed 12/12. Biome rejected formatting in `src/App.tsx`, `tests/wheelEngine.test.ts`, and `src/styles.css`, and flagged one descending-specificity CSS selector. The production build was skipped because the check step failed.

**Root causes**

1. The adaptive-fit callback and JSX contained line breaks that differed from Biome 2.6.11 formatting output.
2. The longest-card regression assertion exceeded the configured preferred line width.
3. The page-header selector had lower specificity than an earlier immersive selector, triggering `noDescendingSpecificity`.
4. An extra blank line before the appended corrective CSS block differed from the formatter output.

**Correction**

- Applied the formatter line wrapping reported by CI to the TypeScript/JSX and test files.
- Raised the page-header selector specificity to match the immersive rule without changing its intended style or scope.
- Removed the extra blank line. No game behavior, card content, or randomization code changed.

### CI correction — result-fit TypeScript null narrowing — 2026-12-17

**CI Run 75:** Unit Tests passed 12/12 and Biome passed. The TypeScript build failed with `TS18047` at the result-fit diagnostic because a closure referenced `game.result` after a preceding null check; TypeScript does not preserve that property narrowing inside the callback.

**Correction**

- Captured the already-validated result in a local constant immediately after reading the DOM references.
- Returned early unless the frame, prompt, action text, and result are all present.
- Used that narrowed local result only inside the fit callback and diagnostic. Kept the existing JSX card ID bound to `game.result.card.id` under its existing non-null render guard.
- No runtime behavior, result data, or card text changed.

**Final verification — CI Run 76**

- GitHub Actions Quality Checks completed successfully on commit `6d509d7e7b09f88f8ec259a5223bad3183700308`.
- Unit Tests: 12/12 passed.
- Biome: passed.
- TypeScript and Vite production build: passed.
- Physical-device visual UAT remains outstanding and must be performed by the owner on iPhone Safari and Desktop.

---

### Owner UAT image-reference result screen revision — 2026-12-17

**Owner answers recorded**

1. Apply the supplied screenshot's visual language to the winner/result screen only; retain the normal full-wheel/idle presentation.
2. Put **แตะที่ว่างเพื่อกลับ** inside the result frame, matching the image reference.
3. Use a structured card model with title, optional condition, and action; inspect existing content before splitting.
4. When tapping outside the hub, fade the result frame and hint at the same time as the wheel and hub zoom back. After the transition, no previous result text or frame remains.
5. Let the enlarged wheel overflow the inner game layout and clip only at the full viewport edge. Keep page scrolling locked.
6. Style the center hub as a bright gold/amber circle with a clear rim and readable 1Z / **หมุนอีกครั้ง** label.
7. Add a back-arrow control, 1ZWonglaoGame brand block, and `?` rules/help control to the game header.

**Newly reported UAT defects**

- The longest wildcard action (`w-08`) overflowed the lower edge of the frame and covered the wheel.
- The result frame/text remained visible while zooming out instead of fading with the wheel.
- Main action text remained oversized instead of reducing toward the 32px floor.
- The frame did not reserve a reliable content area for all text layers.
- The result content overlapped the center hub, making its label difficult to read and its button hard to press.
- The return hint was covered by the main action.
- The zoomed wheel was clipped at a square inner-layout boundary.
- The center hub remained visually oversized during/after zoom-out, with the result card still layered over it.

**Root causes identified from the current branch**

1. `ANIMATION_END` for `zoomOut` returned to `resultReady` and retained the prior result. This made the result appear again after the zoom-out transition.
2. The fit routine measured the action paragraph and outer card, but there was no dedicated inner content box with a fixed measurable height for title + condition + action + hint.
3. The game layout's `overflow: hidden` clipped the transformed wheel at the inner rectangular layout.
4. The previous result card placed the return hint outside its content hierarchy and did not reserve a measured bottom row inside the frame.
5. The game header did not match the approved screenshot and the `?` rules shortcut was not available on the game route.

**Corrections implemented**

- Structured all 72 cards with `title`, optional `condition`, and `action`. The original `prompt` field and its text remain unchanged. Every populated condition/action is an exact substring of the original prompt; 39 cards have a separate condition and 33 use the complete prompt as the action without a condition.
- Updated `getWheelResultPresentation` to return the explicit card title, optional condition, and action.
- Created a dedicated inner result-content area with a separate text stack and a bottom-aligned hint inside the result frame.
- Replaced the prior height estimate with a `ResizeObserver`/`requestAnimationFrame` fitter that measures the full content area and checks both vertical and horizontal overflow. It starts at 80px, reduces by 2px to 32px, and reports the card ID, viewport dimensions, chosen size, and fit status. At 32px overflow it warns and requires owner review; it does not hide, clip, or truncate text.
- Changed the zoom-out reducer completion from `resultReady` to `idle` and clears `result`. The last card remains mounted only during the fade/zoom transition, then is removed. The wheel and center anchor return to their base scale.
- Kept the winner wedge visible during the zoom-out transition so the visual reveal fades with the wheel.
- Set inner wheel/game containers to visible overflow and retained clipping only at the full-viewport page shell. Document/body scrolling remains locked only on the game route.
- Added the screenshot-inspired game header with back navigation, 1Z / 1ZWonglaoGame brand, and `?` button opening the existing rules dialog.
- Changed the hub to a gold/amber circular button with a 1Z mark and **หมุนอีกครั้ง** label; its z-index remains above the result frame.

**Protected content check**

- All 72 card IDs and all 72 original `prompt` strings were compared against the pre-revision branch file and found byte-for-byte identical as values.
- No categories, icons, random-selection rules, draw history, or wheel geometry data were changed.
- No PR or merge was created; work remains on `feature/phase-2-reference-result-card-uat`.

**Required owner UAT**

- iPhone 390px: test `w-08`, `w-01`, and the longest prompt in each category. Check the Console for `[WonglaoGame result-fit]` diagnostics. If any card reports `NEEDS OWNER REVIEW` at 32px, report the card ID and do not reduce the minimum or change the layout without owner approval.
- Check zoom-out end state, not only an intermediate animation frame: the frame and hint must be gone and the hub must be back to normal size.
- Check that the center hub remains pressable with the result frame visible.
- Confirm the wheel can extend beyond the inner layout but is clipped at the viewport edges only.
- Verify header back/help controls, rules dialog close behavior, full-wheel/idle appearance, page scroll lock, and Home scrolling.
- Desktop: verify centered wheel, clipped-at-viewport overflow, text fitting, and header alignment.
- CI must pass before owner UAT handoff. Visual acceptance remains with the owner on physical devices.


---

### CI review — reference result screen implementation — 2026-12-17

**Run 79 — card data syntax**

- Unit-test compilation stopped on a TypeScript syntax error in the newly structured `w-01` card: one extra comma followed the `prompt` property.
- Correction: removed only the extra separator. The stored prompt and all structured card fields were left unchanged.

**Run 80 — formatter review**

- Unit Tests passed. Biome reported formatting differences in the new structured card objects, `App.tsx`, CSS, and the final test block.
- Correction: expanded all 72 card objects to the project's multiline object format, aligned the JSX/Fragment layout, formatted the gold hub radial gradient, removed extra whitespace, and normalized the test file ending.

**Run 81 — duplicate component and CSS specificity review**

- Unit Tests passed. Biome identified duplicate declarations of `WheelRulesDialog` and `WheelGameScreen`, an unused duplicate `WheelGameScreen`, JSX formatting on the duplicate section, and four descending-specificity selectors.
- Root cause: the initial App JSX replacement retained a second copy of the Rules dialog and WheelGame component block after inserting the revised version.
- Correction: kept the single revised component block and removed the duplicate block. Raised the affected game-screen selector specificity so later rules do not fall below earlier rules in the cascade.

**Final CI verification — Run 82**

- Commit: `2aaf5b57fb058db480bcd59f47e15a4d069be585`.
- Unit Tests: passed.
- Biome: passed.
- TypeScript/Vite production build: passed.
- No CI warnings or failures were reported in the completed job steps.
- The exact 72 original `prompt` values were re-compared with the pre-structured baseline and remain unchanged. All 72 cards have a title/action; 39 have a separate condition and 33 omit condition. Every populated action/condition is supported by the original prompt string.
- `main` remains at `155cd6313af7ca4bb49f735c960a00c694ecbbca`. No pull request or merge was created.
- Physical iPhone/desktop UAT is still required; CI success does not establish visual acceptance on owner devices.


---

### CI verification and final specificity correction — 2026-12-17

**Run 82 / Commit `2aaf5b57fb058db480bcd59f47e15a4d069be585`**

- Removed the duplicate `WheelRulesDialog` and `WheelGameScreen` definitions left by the earlier JSX insertion. Exactly one definition of each remains.
- Adjusted the later game-screen CSS selectors to resolve four descending-specificity diagnostics that caused the prior Biome check to fail.
- Unit Tests, Biome, TypeScript, and Vite production build all passed.

**Run 83 / Commit `7118c5a13d374ef14a31201fd869f2ac5508484c`**

- Unit Tests: 12/12 passed.
- Biome: passed, but one non-blocking `noDescendingSpecificity` warning remained at the appended `.page-shell-wheel .wheel-game-layout` rule.
- TypeScript and Vite production build: passed.
- Investigated the warning: the appended rule had specificity `(0,2,0)`, below an earlier `.page-shell-wheel .wheel-game .wheel-game-layout` rule at `(0,3,0)`. This meant the later `--wheel-center-y: 64%` value could be overridden by the earlier 62% rule.
- Correction: raise the appended selector to `.page-shell-wheel .wheel-game .wheel-game-layout`, matching the existing component scope and allowing the later 64% variable to take effect without !important or changing the intended geometry.

**Next verification**

- Re-run Unit Tests, Biome, and the production build after the specificity correction. Physical-device visual UAT remains outstanding.


**Run 84 — final CSS cascade verification**

- Commit: `8c80d5aa8c5b690b479d1bc9760c5faab8907638`.
- Unit Tests: 12/12 passed.
- Biome: passed across 12 files with zero warnings. The remaining specificity warning was resolved by bringing the final game-layout override to the same specificity as the earlier component-scoped rule, so the intended 64% vertical anchor takes effect.
- TypeScript and Vite production build: passed.

**Card layer integrity refinement**

- Card `v-10` retains its source colon at the end of the action line, allowing the displayed action and condition to reproduce the original sentence without losing punctuation.
- The data regression test now checks that the full original prompt can be reconstructed from both structured text layers (in either order, ignoring whitespace only). This is stricter than checking that each layer is merely a substring.

---

### Run 85 — structured card source-preservation test

- Commit: `8ad7ff60179d198140156eb7a3a2f0708cccbceb`.
- Corrected `v-10` so the colon in the original prompt remains at the end of the action line before the venue options in the condition line.
- Strengthened the data regression test for all 72 cards: cards without a condition must show the entire source prompt as their action; cards with a condition must reconstruct the complete original prompt from the condition and action layers in either order, ignoring whitespace only.
- Content audit: 72/72 cards have a title and action; 39 have a separate condition; 33 keep the complete original prompt as the action; no card loses source wording or punctuation.
- Unit Tests: 12/12 passed.
- Biome: passed across 12 files with zero warnings.
- TypeScript/Vite production build: passed.
- main remains unchanged at `155cd6313af7ca4bb49f735c960a00c694ecbbca`. No pull request or merge was created.
- Remaining acceptance work: physical-device iPhone and Desktop UAT of the winner/result layout and zoom-out interaction.


---

### Owner UAT defect report and centered-wheel correction — 2026-12-17

**Owner-confirmed constraints**

The owner reported nine visual defects and confirmed the following locked requirements before implementation:

1. The wheel header must show only the existing Wonglao brand mark/wordmark **Wonglao / GAME**. The wheel-screen tagline stays hidden. No back arrow, Rules button, 1Z tile, `1ZWonglaoGame` label, or `GROUP ROULETTE` subtitle is allowed. The logo returns Home; Rules remain on Home.
2. The center of the wheel is fixed at 50% of the real viewport height (and 50% width) in idle, spin, flash, zoom-in, result, reroll, and zoom-out states.
3. Result layers are ordered inside the frame as title → optional condition → action. The return hint **แตะที่ว่างเพื่อกลับ** is a separate row below and outside the frame.
4. The result frame is content-sized, with no fixed 800px height, excess empty area, clipping, ellipses, truncation, or inner scroll.
5. The main action font is 64px maximum and 32px minimum. At 32px, adjust spacing/layout before requesting the owner's decision. Never reduce below 32px or alter the card wording. Any unresolved overflow must report the card ID, title, condition (or none), and full action.
6. The center hub remains visible and tappable in the stable result state, with an approximately 92px diameter and one readable **หมุนอีกครั้ง** label. It must not scale with the oversized wheel or overlap the result frame. Avoid duplicate text shadows.
7. Pointer visible while spinning, including a reroll started from a zoomed result; hidden during reveal/result/zoom-out; visible again when normal wheel state returns.
8. Category/title remains a separate, smaller text block above the main action, with clear spacing.
9. Main UAT viewport is iPhone 390px. Desktop keeps a centered result frame with maximum width 430px. The older reference image is not a blocker; 50% viewport center is the measurable target.

**Root-cause analysis**

- The wheel-specific `SiteHeader` variant had diverged from the previously locked Section 12 header and introduced extra Back/Rules controls plus the 1Z and GROUP ROULETTE branding. Its header button/tile CSS included the off-palette dark values `#211d27` and `#24202a`.
- Wheel placement was calculated from the app's content area below the header, with multiple legacy 62–65% center variables and downward translate transforms. It therefore did not use the actual viewport center and changed its visual center during zoom.
- The zoomed center anchor inherited the wheel's 2.35 scale. This made the center control grow along with the wheel instead of staying a compact, independent viewport-centered hub.
- The current JSX result card used `is-positioned`, while earlier reveal rules targeted `is-immersive`. Later CSS also used fixed top/bottom geometry and absolute hint positioning, creating an oversized frame and allowing the prompt/hint to occupy conflicting areas.
- The old reveal styling started the main action at 80px, not the owner-confirmed 64px maximum.
- The pointer had no state-based visibility rule, so it remained visible in the winner composition.

**Implementation on `feature/phase-2-centered-wheel-uat-fix`**

- Reused the Home brand header component on the wheel screen. The Home tagline is conditional on Home only; wheel screen contains only Wonglao / GAME and keeps logo navigation disabled during active animation. Removed the wheel-screen Back/Rules/1Z/GROUP header and its rules-dialog state. The Home Rules dialog remains intact.
- Replaced content-area wheel positioning with a viewport-fixed wheel layout. Wheel and anchor use `50dvh` / `50vw` and zoom around that same fixed center; removed the previous bottom-shift transform. Desktop wheel diameter remains bounded to 420px.
- Decoupled the center anchor from wheel scaling. The result-state control is a 92px whisky-amber circle; the existing single button and one label remain. Result-state text shadows are removed to prevent the duplicate/blurred appearance.
- Moved the result hint outside the bordered result frame. The frame contains only title, optional condition, and action; each is a distinct block. The result group is width-limited to 430px and height-limited by the free space above the center hub; the frame itself grows from its content rather than using a fixed height.
- Updated action fitting to start at 64px and step down to 32px. At 32px overflow, the console warning now includes card ID, title, optional condition, and full action so no decision is made by silently shrinking or truncating text.
- Pointer visibility is derived from the wheel phase: visible during spin/flash (including reroll while zoomed), hidden during zoom-in/result/zoom-out, and visible again after idle.
- Existing card data, 72 source prompts, category ordering, draw history, randomization, and one-center-control game interaction were not changed.
- Formalized the latest owner-confirmed visual constraints in Section 17 of `PHASE-2-SPEC.md`, which explicitly supersedes conflicting Section 16 header/result-hint details.

**CI issues encountered and corrective actions**

- Runs 89–94 repeatedly reported Biome issues while the revised header/result JSX and CSS were being integrated. The actionable findings were: an unnecessary JSX Fragment after removing the wheel Rules dialog; a selector with specificity `(0,2,0)` below an earlier `(0,3,0)` rule; and formatter-required JSX/CSS line layout. The Fragment was removed, the result-card selector was raised to `(0,4,0)`, and the JSX/CSS formatting was corrected.
- Run 95 passed Unit Tests (12/12) but Biome detected that the overflow warning also used `resultPresentation.title` and `resultPresentation.condition` inside `useLayoutEffect` without listing them as effect dependencies. Added both values to the dependency list in commit `b4f404b401eb41de8a5d56b0bd501efd1e66320f`.
- CI verification for that dependency correction is pending at the time of this log entry. Do not treat any of Runs 89–95 as a successful final verification.
- Owner-device visual UAT has not been performed by the developer. The owner must still verify iPhone 390px and Desktop layout, animation, hub interaction, and text fit.

**Repository protection**

- Base commit: `ab2aa92f8807043bce4e47dd7f7efcee5207573b`.
- Work is confined to `feature/phase-2-centered-wheel-uat-fix`. `main` remains `155cd6313af7ca4bb49f735c960a00c694ecbbca`.
- No Pull Request was opened and no merge was performed.


**Final CI verification after the dependency correction**

- Run 96 / source commit `b4f404b401eb41de8a5d56b0bd501efd1e66320f`: **success**.
  - Unit Tests: 12/12 passed.
  - Biome: checked 12 files; no formatting errors, lint errors, or warnings.
  - TypeScript application check and Vite production build: passed (`vite v8.4.2`; 22 modules transformed).
- Run 97 / documentation commit `f6fc9335cead50f383308e168d202dae1c942b99`: **success**.
  - Confirms the branch including Section 17 and this development-log entry passed the same CI workflow.
- The missing `useLayoutEffect` dependencies from Run 95 were resolved by explicitly listing `resultPresentation?.condition` and `resultPresentation?.title`. The 32px owner-review warning now carries the complete card content.
- Code CI is green. Physical iPhone 390px and Desktop visual UAT is still awaiting the owner; no device-level pass is claimed.
- Final protected-repository check at this point: `main` remains `155cd6313af7ca4bb49f735c960a00c694ecbbca`; no Pull Request or merge exists.

---

### Owner UAT correction — winner spotlight, fit measurement, and Thai text — 2026-12-17

**Owner's new UAT report**

The owner reported that the winning wedge was mostly hidden behind the result frame, non-winners were not dimmed enough, the winning icon was missing, the result action did not shrink for a long card, text spilled over the hub and hint, the return hint was unreadable, the hub's 1Z and label were too small, the header divider was crossed by the amber rim, and a square zoom-layer seam was visible. The owner identified the UAT device as **iPhone 17 Pro Max**, using a 390px-wide screenshot.

The owner also explicitly rejected the w-01 condition/action split because “เลือกหัวข้อหนึ่งเรื่อง” belongs to the same instruction sentence. The Thai mai-yamok suffix “ๆ” must stay with its preceding word.

**Root causes established from the code and failed CI logs**

- The result-group previously relied on max-height while its height remained auto. An auto-sized container can expand to its content height, causing clientHeight to track the oversized content. The existing resize loop then failed to see the true available space and incorrectly kept the action at the starting size. The new result-group has a definite viewport-derived available height, while the visible bordered frame remains content-sized within that bound. The fit loop now compares the outer group, card, content area, and action paragraph.
- The winner segment's spotlight path was painted after the segment icons, so the gradient covered the selected icon. The selected icon is now rendered again after the gradient and border, in the exposed part of the winner wedge. The segment border is highlighted, and the other segments dim only while the spotlight is active.
- The spotlight icon is positioned closer to the hub in wheel coordinates; with the existing 2.35 reveal scale, its 32px SVG icon renders at approximately 75px on screen. The result frame's bottom clearance now reserves the icon's position and a gap before the hub.
- The previous center hub used a text 1Z monogram and a 11px label. It now uses the existing Wonglao BrandMark, a 16px reroll label, a 92px result-state diameter, no blur/filter, and explicit pointer-event behavior. The hub's z-index is above the result frame and wheel.
- The return hint had been placed relative to the result card or in a bright wedge area. It is now a separate dark pill row beneath the hub, outside the spotlight fill.
- Header stacking and the fixed wheel layout previously used different stacking contexts. The final wheel viewport uses a continuous walnut background, the header has a higher stacking layer, and the fixed game layout clips only at the viewport.
- w-01 had a condition field containing the start of a single instruction sentence. That field was removed; the entire original prompt now displays as the action. The prompt source string itself is unchanged. The number of actual explicit condition fields is therefore 38 (previously 39).
- A plain regex initially grouped too much Thai text with “ๆ”. It was replaced with Thai word segmentation using Intl.Segmenter("th", { granularity: "word" }) so the immediately preceding word and mai-yamok stay together, while the rest of the sentence remains naturally wrappable. The original text is preserved exactly.

**Implementation on feature/phase-2-winner-spotlight-uat-fix**

- Added a winner radial gradient that strengthens from the hub toward the segment rim, a high-visibility outline, a winner icon layer above the gradient, and 30% opacity for non-winning segments during the spotlight state.
- Reserved a bounded vertical text-fit region ending above the exposed winner icon. The bordered result card uses intrinsic content height within that region, with 64px maximum and 32px minimum action text. The fit loop measures group, card, content, and prompt overflow and logs full card content when 32px is still insufficient.
- Replaced hub 1Z with the Wonglao brand mark; increased **หมุนอีกครั้ง** to 16px; preserved the existing 92px hit target and immediate reroll reducer path. The center anchor remains fixed at 50% of viewport width/height and does not scale with the wheel.
- Moved **แตะที่ว่างเพื่อกลับ** to a separate dark, high-contrast row below the hub. It uses 14px type and does not take pointer events.
- Raised the persistent Wonglao header above the wheel and unified the full-viewport wheel background to remove visible rectangular layer boundaries.
- Corrected w-01 to have no condition and the entire source sentence as its action. Added regression tests for this rule and for Thai mai-yamok wrapping.
- Kept the original 72 source prompts, randomization, selected-category/card logic, draw history, category order, and single-center-control interaction unchanged.

**CI chronology and corrective actions**

- Runs 100–106 were iterative failures while the new UAT fixes and regression tests were being integrated. The first failures exposed the test's stale condition count (39 instead of 38 after removing the invalid w-01 condition), and the initial Thai wrapping assertion was too broad. The expected condition count was changed to 38; the segmentation test now asserts only **สั้น ๆ** is kept together.
- Run 107 included 14 tests; the functional test suite passed after the Thai-word segmentation assertion was corrected. Biome still reported an optional-chain warning and CSS formatting differences.
- Run 108 fixed the optional-chain warning but retained CSS formatting errors.
- Run 109 narrowed the remaining CSS formatting differences to selectors whose line wrapping did not match Biome's output.
- The formatting correction is in commit d071531d78252580adae5c623eb9ca8f4e3dd801. Run 110 on this commit passed the full workflow: Unit Tests, Biome, TypeScript, and Vite production build.
- The CI run is a code-quality/build result only. It does not establish that the visual composition has passed on the owner's physical iPhone 17 Pro Max.

**Repository protection**

- Work is confined to feature/phase-2-winner-spotlight-uat-fix, based on feature/phase-2-centered-wheel-uat-fix at 5627e69103dda8ff447c4965e6fcc31debaf0845.
- main remains 155cd6313af7ca4bb49f735c960a00c694ecbbca.
- No Pull Request was opened and no merge was performed.
- Owner UAT on iPhone 17 Pro Max and Desktop remains outstanding.

---

### Owner-confirmed grouped zoom and sequential result return — 2026-12-17

**Owner-approved decisions**

1. Use wheel-centre Y=53% of the Visual Viewport before spin and after zoom-out; use Y=78% during winner reveal/result. These are positions, not scales. Normal scale=1.0; reveal scale=1.4716981132.
2. Put the wheel, pointer, center control, and separate winner-icon overlay in one transform group. Keep the persistent header and result frame outside it.
3. Keep the selected category's normal wheel icon at the same equal-radius coordinate as every other icon. Render a second, temporary winner icon in the exposed wedge between the frame and center button.
4. Put category/title, an optional genuinely distinct condition, full action, and the return hint in one frame. The hint is a small final line in normal flow.
5. Use a dark frame at about 88% opacity (approved range 85–90%) and preserve a bright, clear winner wedge outside the frame.
6. Fade the complete result and hint first while the group remains at 78%. Only after the fade, animate the shared group back to 53%. Lock game input through both phases.

**Implementation on feature/phase-2-sequential-zoom-scale-53-78**

- Created the feature branch from feature/phase-2-winner-spotlight-uat-fix at 414d6ac53c9163b4963cced1f5ac0f3134beeebd. The source branch descends directly from feature/phase-2-centered-wheel-uat-fix and includes its later 13 commits.
- Added one shared wheel transform group containing the wheel, pointer, center button, and temporary winner icon overlay. Normal wheel-centre Y=53% and result Y=78% are independent of transform scale. Normal scale=1.0; result scale=1.4716981132. The Y anchors synchronize to the Visual Viewport.
- Kept the center button at 62px in the normal wheel and 96px in the result. Its dimensions, brand mark, and reroll label are counter-scaled so their displayed size does not inherit the group enlargement.
- Restored all six normal wheel icons to their original equal-radius 108-unit positions. Removed the old in-SVG winner-icon relocation and added a temporary separate overlay positioned from the selected segment's final rotation.
- Moved **แตะที่ว่างเพื่อกลับ** into the bordered result frame after the action. The frame background is 88% opaque.
- Added a reducer fadeOut phase. The result frame and in-frame hint fade while the wheel stays at Y=78% and scale1.4717. The separate winner overlay remains bright. Only after fadeOut ends does zoomOut begin, returning the group to Y=53% and scale1.0. The shared layout ignores input during both phases.
- Added reducer regressions for the two-step exit, preserving winner index/rotation/draw history, and rejecting repeated input during fade and zoom-out.
- Preserved all 72 prompts, the source card content, category order, random selection, draw history, and the one-center-control reroll behavior.

**Verification and remaining UAT**

- Updated PHASE-2-SPEC.md with the owner-confirmed Section 19 acceptance requirements.
- The implementation is committed on this feature branch (implementation commit 1775f0a, followed by Biome-formatting commits 5eb4def and e18a32d). CI verification against the final source head is still pending.
- The screenshot comparison of the normal wheel before spin versus after zoom-out, plus iPhone 390px and Desktop visual UAT, must still be performed by the owner. No visual pass is claimed.
- main remains at 155cd6313af7ca4bb49f735c960a00c694ecbbca. No PR or merge is created by this change.

---

### Owner UAT correction — iPhone Safari wheel geometry and shared centre button — 2026-12-17

**Owner-confirmed requirements**

- The values 53% and 78% represent the wheel centre's vertical position relative to viewport height, not transform scale.
- Normal state before spin and after zoom-out: centre Y=53%; reveal/result: centre Y=78%.
- Normal wheel visible outer diameter must match the accepted 10:44 reference at 76vw (296.4px at390px width;334.4px at440px width).
- Keep the reveal zoom ratio from the previous bright-winner composition, but make translation and zoom independent.
- Replace the separate centre anchor/button positioning with one absolute HTML button that is both the visible hub control and touch target. Alignment with the SVG centre ring must be ≤1 CSS px; hit target at least52×52px.
- Keep the selected wheel icon at its original equal-radius coordinate. Render a second 44px winner overlay centred in the exposed wedge with ≥8px clearances from both the frame and hub, shrinking the overlay before allowing overlap.
- Add Playwright WebKit E2E tests for iPhone15 Pro, iPhone16 Pro, and the owner's iPhone17 Pro Max CSS viewport440×956. The owner will perform final physical-device testing on iOS27.3.

**Historical CSS comparison and wheel-size root cause**

- The older branches used mobile diameter caps of344px (and304px on short viewports) and a420px Desktop cap. Those historical CSS values do not correspond to the owner's measured 296px reference at390px; therefore the accepted screenshot measurement (76vw) is used as the visual acceptance value for this correction.
- The previous normal-size regression came from sizing a virtual canvas as `(100vw - 32px) / 0.53` and then applying the same0.53 transform. That multiplication cancelled out the intended normal scale and produced a nearly full-width wheel (about358px at390px, instead of the accepted296px).
- New CSS defines the visible outer-rim diameter separately from the square SVG viewport and compensates for the outer circle's 348/360 viewBox ratio. Normal displayed diameter is76vw (with the existing Desktop420px and short-height304px caps).

**Implementation on `feature/phase-2-ios-safari-wheel-fix`**

- Created the branch from the previous approved implementation head `65cc9883ddb0074d2fde022e6667062d6df2e72d`. All changes remain isolated from `main`.
- Separated vertical anchoring from transform scale:
  - `--wheel-center-normal-y:53dvh`.
  - `--wheel-center-result-y:78dvh`.
  - normal transform scale1.0.
  - result transform scale1.4716981132, preserving the previous result-to-normal zoom ratio without reusing the Y percentages as scale.
- Set the complete visible normal outer rim to76vw, which evaluates to296.4px at390px and334.4px at440px. A separate desktop cap remains420px; short viewports use a304px cap.
- Removed the extra centre-anchor wrapper from JSX. The single HTML `button.wheel-center-control` is now positioned directly at50%/50% in the shared transform group and supplies both visible rendering and touch handling. Its 52px minimum hit dimensions are counter-scaled with the parent group.
- Added test selectors for the layout phase, transform group, SVG hub ring, outer rim, HTML centre button, original category icons, winner overlay, and result frame.
- Kept the original category icon coordinate at radius108. The temporary result overlay is positioned at radius99 (between the SVG hub radius31 and winner wedge outer radius166), renders44px, follows the shared transform, and ignores pointer events.
- Kept hidden/decorative pointer and visual layers non-interactive; the layout continues to lock all input during fadeOut and zoomOut.
- Added `playwright.config.ts` and `e2e/wheel-layout.spec.ts` with WebKit profiles for iPhone15 Pro, iPhone16 Pro, and iPhone17 Pro Max forced to440×956. Assertions cover centre alignment, hit test, touch target, centre Y, normal rim size, result zoom ratio, star clearances, original icon coordinate stability, sequential result fade and zoom-out, and input locking.
- Added `@playwright/test`1.66.0 and the `test:e2e` npm script; ignored Playwright output folders in `.gitignore`.
- Added a separate `.github/workflows/wheel-webkit-checks.yml` workflow that installs WebKit only and runs unit tests, browser tests, and production build. The existing quality workflow was not replaced; no deployment workflow or GitHub Pages configuration was modified. The new workflow is not configured as a required dependency of a deployment job.

**Automated verification chronology and corrections**

- The first WebKit installation succeeded using `npx playwright install --with-deps webkit`; the CI log showed WebKit27.2 downloaded successfully in approximately29 seconds. This confirms the WebKit-only CI installation is practical for this repository.
- Initial Playwright execution reached all three device profiles but stopped on an invalid test assumption: the wheel heading is hidden by the existing full-screen wheel CSS. The test was corrected to wait for the wheel layout's `data-wheel-phase="idle"` state instead of requiring the hidden heading to be visible. This was a test-selector issue, not evidence of a layout failure.
- Historical early Quality Checks runs exposed Biome formatting differences in newly changed JSX and callback indentation. Those formatting-only issues were corrected and subsequent Quality Checks passed Unit Tests, Biome, and Production Build.
- Initial WebKit failures included a hidden-heading assertion that did not match the full-screen wheel layout, an incorrect icon-centre measurement based on SVG bounding boxes, and timing assumptions that did not wait for the real WebKit transitions. Tests were corrected to wait on the layout phase and use SVG screen matrices; wheel settlement now checks actual `top`, `transform` scale, and active transitions before dispatching the completed phase.
- A WebKit CI run uses Playwright's WebKit27.2 build, not the native Safari application on the owner's iOS27.3. Physical-device UAT remains mandatory.

**Repository protection**

- Work is on `feature/phase-2-ios-safari-wheel-fix`; no merge or Pull Request has been created.
- `main` remains `155cd6313af7ca4bb49f735c960a00c694ecbbca`.
- No GitHub Pages deployment workflow/configuration was changed.
- The feature branch has not been approved for merge. Final owner UAT is required on the physical iPhone17 Pro Max (iOS27.3, CSS width440px) and Desktop.


---

### Latest WebKit regression root-cause fixes and verification — 2026-12-17

This entry supersedes earlier statements that the WebKit E2E run was pending or only partly successful.

**Final verified pre-cleanup commit and CI**

- Feature branch: `feature/phase-2-ios-safari-wheel-fix`.
- WebKit-passing commit: `9c32e4dc1b814b515b1349c3841cbfc33723a4a5`.
- Quality Checks run #182 passed Unit Tests, Biome, and production Build.
- Wheel WebKit Checks run #55 passed Unit Tests, E2E, and production Build. The E2E scenario passed across:
  - WebKit iPhone 15 Pro.
  - WebKit iPhone 16 Pro.
  - WebKit iPhone 17 Pro Max at explicit 440×956 CSS viewport.
- A subsequent small cleanup commit removed temporary `console.log` geometry diagnostics from the E2E file only. The branch-tip CI run after this cleanup must be checked before final handoff.

**Additional problems encountered and root causes**

1. **Short-height Safari viewport mismatch:** A test profile using a 659px visible viewport showed `53dvh` at approximately 54.1% of the actual visible height. A plain `dvh` anchor was not sufficiently reliable for the accepted 53%/78% definition. The wheel now reads `window.visualViewport.height` and `offsetTop`, sets the normal/reveal anchors in pixels from those values, and listens for visual viewport resize/scroll plus window resize. The final WebKit pass confirmed normal Y returns to 53% within tolerance.
2. **Premature input unlock during zoom-out:** WebKit may deliver `transitionend` events for `top` and `transform` before the rendered matrix and top position are fully settled. The reducer previously could reach `idle` while the group still reported active transitions (one observed short-height run showed the wheel near 56%). The new `settleWheelTransformAfterPaint` checks computed top against the appropriate viewport anchor, matrix scale against 1.0/1.471698, and active top/transform transitions. It waits on requestAnimationFrame until all conditions are met before dispatching `ANIMATION_END`. The timer is a bounded recovery path, not the normal completion path.
3. **Centre button visually aligned but hit test intercepted:** On the iPhone16 Pro WebKit profile, the ring/button centres differed by only about 0.15 CSS px, but `elementFromPoint` returned a span in the result frame instead of the button because the visible result group had `pointer-events:auto` in a separate stacking context. Changing the visible result group to `pointer-events:none` preserved the result visuals while allowing the HTML hub button to receive the hit test. The final passing WebKit run verifies the hit target before spin, during result display, and after zoom-out.
4. **Misleading SVG bounds:** `getBoundingClientRect()` for an SVG circle with effects did not always represent the true geometric rim. Automated diameter and zoom-ratio assertions now use `getBBox()` transformed through `getScreenCTM()`.
5. **Fade-in/reduced-motion/touch-edge flakiness:** Headless WebKit profiles sometimes left an unnecessary result fade-in at opacity 0 or did not advance animation timing when the simulated tap landed in the bottom gesture region. The result now becomes fully visible immediately on reveal; the required close animation remains a dedicated 220ms `wheel-result-fade-out` keyframe, with `animationend` initiating zoom-out. Tests set all devices to `reducedMotion: "no-preference"` and tap a verified empty point away from the home-indicator area.
6. **WebKit install time:** The first WebKit-only install took roughly 30–60 seconds. The workflow now caches `~/.cache/ms-playwright` with a key tied to the Playwright version; later logs showed a cache hit. Only WebKit is installed. The workflow remains a separate file and does not become a dependency of GitHub Pages deployment.

**Remaining owner UAT**

- [ ] On the real iPhone 17 Pro Max running iOS 27.3, verify before spin and after zoom-out: centre Y=53%, wheel rim=76vw, centre button visibly aligned and responds to touch.
- [ ] On result: centre Y=78%, reveal zoom remains separate, result text/frame and bright winner wedge remain clear, hub button is aligned and tappable, selected overlay stays in the wedge with ≥8px frame/hub clearance.
- [ ] Tap empty background: full result and hint fade completely while wheel stays at reveal position; only afterward does the wheel return to Y=53% and normal scale; no touch is accepted during the transitions.
- [ ] Repeat the same visible checks on desktop.
- [ ] Do not treat Playwright WebKit as native iOS Safari: final physical UAT is still required.

**Repository protection**

- No merge or pull request created.
- `main` remains untouched at `155cd6313af7ca4bb49f735c960a00c694ecbbca`.
- Existing GitHub Pages deployment workflow/configuration remains unchanged; the WebKit workflow is separate and non-blocking.

---

### Final iPhone viewport / WebKit validation — 2026-12-17

**Additional root cause and correction**

- Intermittent WebKit hub hit-test failures on the iPhone16 Pro viewport were traced to the full-screen `.wheel-result-group.is-visible` overlay retaining `pointer-events:auto`. In some WebKit layouts a result-content `<span>` became the top hit-test element over the transformed hub, even though the HTML button and SVG ring centres differed by less than 1 CSS px.
- Changed the visible result group to `pointer-events:none`. The result frame remains visible, and blank-area taps continue bubbling to the wheel-game surface handler. The single centre HTML button remains the only interactive hub hit target.
- Added regression assertions that the visible/fading result group has `pointer-events:none`, `elementFromPoint()` at the hub resolves to the HTML `BUTTON`, and both the SVG-ring centre and button centre hit tests resolve to that same button. These checks run before spin, during result reveal, and after zoom-out.
- Kept the separate winner overlay bright and visible during frame fade; the result frame and hint fade first, then the shared wheel group translates/scales back. No winner-overlay fade runs ahead of that sequence.

**Final browser and quality verification**

- WebKit Run56 (`49986526414`) passed all three profiles: iPhone15 Pro, iPhone16 Pro, and iPhone17 Pro Max forced to CSS viewport440×956. The run completed unit tests, E2E tests (3 passed), and production build.
- WebKit Run57 (`49986881083`) and Quality Checks Run184 (`49986881077`) passed on follow-up source head `80dd5b7c152b0bb8e03deefcea29cc807e106511`.
- After correcting the result-group hit-test layer, WebKit Run61 (`49987057270`) passed WebKit installation, unit tests, all three Playwright E2E device profiles, and production build. Quality Checks Run188 (`49987057217`) passed Unit Tests, Biome, and production build on source head `93811d3b6dc0ec11e8583c2a06fd3380caa65cc1`.
- Measured stable normal-state wheel geometry from WebKit Run56/Run61:
  - iPhone15 Pro emulation (393×659): visible rim **298.67px** (76.0vw), centre Y≈**53.0%**, scale **1.0**, no active wheel transitions after idle.
  - iPhone16 Pro emulation (402×681): visible rim **303.99px** (75.62vw; the approved 304px short-viewport cap applies), centre Y≈**53.0%**, scale **1.0**, no active wheel transitions after idle.
  - iPhone17 Pro Max emulation (440×956): visible rim **334.39px** (76.0vw), centre Y≈**53.0%**, scale **1.0**, no active wheel transitions after idle.
- In reveal state all three profiles reached centre Y≈**78.0%** and scale **1.4717**. The centre button remained the top hit target, was at least52×52px, and its centre stayed within1 CSS px of the SVG ring. The original six icon anchor radii matched before spin and after zoom-out.
- WebKit-only installation was practical. The workflow caches `~/.cache/ms-playwright`; subsequent runs report a cache hit and install WebKit only. The separate workflow runs unit tests, browser tests, and production build; it has no dependency on the GitHub Pages deployment workflow.
- Playwright WebKit is a WebKit browser build, not the native Safari application on iPhone/iOS27.3. It provides automated regression coverage but does not replace the owner's physical iPhone17 Pro Max (CSS width440px) and Desktop visual UAT.

**Repository state**

- Changes remain on `feature/phase-2-ios-safari-wheel-fix`. No PR was opened and no merge performed.
- `main` remains `155cd6313af7ca4bb49f735c960a00c694ecbbca`.
- No GitHub Pages deployment workflow/configuration was modified.
- Owner visual UAT is still outstanding: compare normal wheel diameter/icon locations before spin versus after zoom-out on the physical iPhone17 Pro Max running iOS27.3, then verify Desktop. Do not merge until the owner approves UAT.

### Final HEAD confirmation after documentation corrections — 2026-12-17

- The corrected Section 19 and Section 20 now consistently describe 53%/78% as Visual Viewport centre Y positions, with independent scale1.0/1.4716981132 and the 76vw normal outer-rim target.
- Added an explicit E2E assertion that the visible and fading result group remains `pointer-events:none`, and that hit tests at both the SVG-ring centre and button centre resolve to the same single HTML `BUTTON`.
- Final WebKit Run63 (`49987397636`) passed all three device-profile tests and the production build on feature-branch head `3b4c441fc55cec2ca79463928f25db66a4695ea8`. The Playwright E2E report was `3 passed (33.9s)`.
- Final Quality Checks Run190 (`49987397629`) passed Unit Tests, Biome, and TypeScript/Vite production build on the same head.
- Final normal wheel measurements, result geometry, sequential fade/zoom-out, winner-overlay clearance, one-button hit-test, and original-icon coordinate checks were all covered by the WebKit E2E assertions. The separate result-frame pointer-events regression is now explicitly guarded.
- Current branch head at this log entry: `3b4c441fc55cec2ca79463928f25db66a4695ea8`. `main` remains `155cd6313af7ca4bb49f735c960a00c694ecbbca`; no PR/merge was created.
- The workflow directory contains the existing `quality-checks.yml` and the new standalone `wheel-webkit-checks.yml`. No deployment workflow is referenced or required by the new WebKit job; GitHub Pages deployment configuration was not modified.
- Final owner UAT remains outstanding on the physical iPhone17 Pro Max running iOS27.3 (CSS viewport width440px) and Desktop. Playwright WebKit is not native iOS Safari and automated success is not physical-device visual acceptance.

---

### Owner-reported center logo/label movement during zoom-out — 2026-12-17

**Scope and observed behavior**

- Owner confirmed the center circle itself remains centered; the Wonglao mark and "หมุนอีกครั้ง" label inside it visibly shift during zoom-out.
- Reproduction point: after tapping blank space to dismiss the result, while the wheel returns from the reveal state to the normal state.
- Targets: physical iPhone 17 Pro Max Safari and Desktop emulation.
- Owner approved the center hub to shrink smoothly from 96px to 62px while the logo, label, and their spacing retain a constant on-screen size until the existing result content is removed at the end of zoom-out.

**Root cause in the previous CSS**

- The wheel group's transform transitioned for 520ms, but the unregistered custom properties --wheel-transform-scale and --wheel-hub-size changed immediately when the is-zooming-out class was applied.
- The logo, label, and spacing use inverse-scale calculations from --wheel-transform-scale. Because that value switched to 1 before the parent transform had completed its 1.4717-to-1 transition, the inverse-scale compensation no longer matched the rendered parent scale. This caused the logo and label to grow/shift transiently even though the hub remained centered.
- Existing endpoint tests verified alignment before and after the animation but did not sample logo/label geometry during the 520ms zoom-out.

**Scoped correction**

- Register --wheel-transform-scale as an animatable number and --wheel-hub-size as an animatable length, both inherited by the center button.
- Transition both properties with the same 520ms cubic-bezier timing as the wheel's position. The wheel transform now follows the interpolated scale value; inverse-scale sizing for the logo, label, and gap therefore remains synchronized on every rendered frame.
- Keep the same single HTML center button, CSS center anchor, end-state values (scale 1.4716981132 to 1; hub 96px to 62px), and existing visibility lifecycle.
- Extend the settlement guard to wait for the hub-size transition as well as wheel position and scale.
- Extend the iPhone WebKit E2E scenario to sample the actual button, logo, label, and center-ring geometry through zoom-out. It checks smooth monotonic hub shrink, constant on-screen logo/label dimensions and spacing, center alignment, and removal of the result label after the transition.

**Out of scope / preserved**

- No random-selection, wheel-rotation, card-content, winner-overlay, wheel-diameter, 53%/78% anchor, reveal, fade, input, or center-button action behavior is intentionally changed.
- The change remains limited to the existing feature branch. No main-branch or deployment workflow changes.
- Physical iPhone Safari and Desktop owner UAT are still required after automated checks pass.


**Initial CI feedback and test-harness correction**

- The first run after the scoped implementation (Quality Checks #192, Run ID 49997702209) passed all 14 Unit Tests. Biome then reported a JSX return-line formatting difference in App.tsx; no TypeScript/build result was produced on that run because the workflow stops after the formatting check.
- The first WebKit run (#65, Run ID 49997702397) reached all three iPhone profiles and passed Unit Tests, but the new geometry sampler started only after Playwright had awaited the zoom-out phase and a visibility assertion. It therefore captured only the remaining few frames rather than the full transition. This was a test-harness timing issue, not evidence that the UI transition ended early.
- Corrected the App.tsx formatting and armed the sampler with a MutationObserver before the blank-area tap, so sampling begins on the exact DOM phase change to zoomOut. Added a Desktop 1366×768 WebKit project and adjusted the expected rim geometry to retain the approved 420px desktop cap.


**Full-duration WebKit sampling findings and assertion correction**

- The sampler was extended to continue when an SVG screen matrix is temporarily unavailable, record that condition, and capture through 560ms so the final 520ms transition endpoint is included.
- The resulting iPhone 17 Pro Max WebKit samples showed the hub shrinking from approximately 95.98px to 62px over the transition. The logo stayed around 24.99–25px, the label around 73.88–73.97px, and the vertical gap around 2.98–3.00px. Hub/ring centre deviation stayed below 0.20px in the inspected samples.
- WebKit emitted roughly 9–10 samples across the full 560ms interval in these CI profiles rather than the 20+ samples assumed by the test. It also emitted one trailing sample after the layout had entered `idle`; that sample correctly showed the result logo/label removed.
- Updated the regression test to validate every sample whose phase is `zoomOut`, require at least six observations including the start and end (≥500ms), verify stable content geometry, smooth hub shrink, and separately assert the trailing idle sample no longer contains the result content. This avoids misclassifying a correct transition as a failure because the emulated browser does not deliver 60 animation frames per second.


**Controller-side sampling update — 2026-12-17**

- RAF-driven sampling in the emulated WebKit CI was highly variable: some profiles delivered only one callback for a 560ms window, while others delivered 5–10. The recorded geometry still showed the logo/text size compensation behaving correctly, but frame-count assertions could not be reliable.
- Replaced the E2E frame collector with Playwright-controller polling at approximately 40ms intervals while the layout is in `zoomOut`, continuing through the idle state. The sampler reads the rendered button, logo, label, ring, custom scale and active transitions without depending on browser RAF cadence.
- The test still requires at least six samples during zoomOut, samples spanning at least500ms, hub shrink from96px to62px, constant logo/label/gap geometry, center alignment, and result content removal in idle.


- Follow-up correction: the polling interval itself now uses the Playwright test runner's Node timer rather than `page.waitForTimeout`, because browser timers are throttled in the same emulated WebKit profiles. DOM measurements still come from the rendered page through Playwright evaluation.


- On the next controller-polling run, iPhone16 Pro, iPhone17 Pro Max, and Desktop all passed. iPhone15 Pro's last sample still tagged `zoomOut` was taken just before the transition completed (hub width66.83px); the following idle state removes the result content. The acceptance assertions now separately verify the late zoomOut frame remains within the last 8px of the target and verify the exact 62px hub/1.0 scale endpoint in idle.


**Mobile WebKit CI timing boundary**

- The desktop WebKit profile passed the controller-side multi-sample zoom-out assertions, including smooth hub shrink and stable logo/label geometry.
- The iPhone 15/16/17 WebKit emulation profiles did not advance the browser transition clock consistently during CI polling: some runs held the first sampled geometry until the phase changed, while the physical Safari behavior cannot be inferred from that headless emulation timing.
- Split the automated responsibility: Desktop WebKit continues to verify multiple samples throughout the full 520ms transition; the three iPhone WebKit projects verify the transition properties are declared, reveal/idle geometry and hit targets remain correct, and the result content is removed at idle. The owner's real iPhone 17 Pro Max Safari UAT remains required to verify motion smoothness on device.


**Final WebKit automation scope clarification**

- Repeated CI runs showed that Playwright WebKit's mobile emulation does not consistently advance the CSS transition timeline while the test runner polls computed styles. In one run, all three iPhone profiles retained the reveal geometry through the sampled `zoomOut` phase while Desktop passed; in another run the Desktop timeline was also delayed. This is a test-environment scheduling limitation and cannot be used as evidence about native iOS Safari.
- Removed the non-deterministic multi-frame poll from the shared WebKit E2E test rather than marking unreliable frame counts as a product failure or as a pass.
- The WebKit E2E now verifies that both registered scale/hub custom properties have the intended 520ms transition, and continues to verify reveal, idle geometry, center alignment, touch target, result dismissal, and interaction flow on all four profiles. The observed stable multi-frame measurements remain documented above as diagnostic evidence, not a universal CI guarantee.
- Owner visual UAT on the physical iPhone 17 Pro Max Safari and Desktop remains the acceptance step for the actual smoothness of the center logo/text.


---

### Owner-approved Result Card Fit & iOS Safari implementation — 2026-12-17

- Owner approved the Result Card Fit plan after confirming the same visual overflow occurs in Safari and installed Add to Home Screen/PWA mode.
- Locked rules: expand the frame before reducing Action text; start at64px; reduce in2px steps; 32px hard minimum; preserve all source wording; report any card that still fails at32px.
- Result frame bottom must be calculated from the rendered Winner Icon and center-control bounds with at least8px clearance, rather than relying only on the previous fixed 50dvh/bottom-clearance calculation.
- Automated coverage is being added for all72 Group cards at390×844,440×956,and360×640 CSS viewport sizes (216 cases), including exact rendered text, grapheme count, fitted font size, visual line bounds, and safe clearances.
- Deterministic card selection is development-only and must not change production random selection or draw history.
- Physical Safari and installed PWA UAT remain required after CI.
