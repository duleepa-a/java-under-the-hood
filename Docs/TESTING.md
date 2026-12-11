# Testing Strategy

## Goals

Tests should protect the educational correctness of the memory model, not merely check that components render.

## Current Phase 0–5 coverage

Run `npm run lint`, `npm run typecheck`, `npm test`, `npm run build`, and
`npm run format:check` from the repository root. The original workspace tests
cover preview reset preserving source, selection clearing, sample visibility,
empty editor diagnostics, keyboard tab navigation, inspector selection, output
collapse, and disabled execution controls. Monaco is mocked only for these
component tests; no simulated execution results are asserted.

After building, run `npm run test:browser` (install Chromium with
`npx playwright install chromium` first). The two Playwright projects check the
real Monaco editor's Java highlighting, editing/restoration, memory navigation,
selection, empty state, reset, absence of browser exceptions, and absence of
horizontal overflow at desktop and mobile widths. Screenshots are saved under
`test-results/` for visual inspection. An installed Chrome may be selected via
`PLAYWRIGHT_CHANNEL=chrome`; see the PowerShell example in the README.

Phase 2 adds domain tests for declaration extraction, static versus instance
scope, overloaded methods, constructor signatures, literal classification,
unsupported expressions and syntax, nested/local/anonymous scope isolation,
parse failure, empty input, and size limits. Hook tests cover debounce,
superseded asynchronous results, unmount cancellation, and load failure.
Component tests cover live Class Data updates, initializer/runtime separation,
partial results, invalid source clearing the overview, and unchanged heap samples.

Each desktop/mobile Playwright project also checks changing a class name, field
initializer, static modifier, and method signature without Run, then verifies
parse errors, unsupported initializer warnings, and recovery via Restore example.
Desktop editing uses Monaco; mobile editing uses the explicit plain-text mode
because Monaco does not officially support mobile browsers. The mobile test
also verifies switching back to Monaco without losing the source. The suite
starts its own production server on port 3100 and cannot reuse a dev server.

Phase 3 adds deterministic simulator tests for the starter, constructor and
method frames, field defaults/initializers, static/instance assignment, aliases,
null and reference reassignment, parameter shadowing, field reads, output per
snapshot, int boundaries, unsupported syntax, invalid programs, semantic/null
failure, and source/step/object/frame/output limits. Earlier snapshots are checked
after later mutations to protect reversible navigation.

Timeline/hook tests cover bounded seeking, playback, speed, stop-at-end behavior,
source mismatch, reset, ignored late run results, and adapter failure. Component
tests run the actual simulator through the workspace, confirming heap/stack
state, separate source and static values, output, stale-source behavior, rerun,
reset preserving source, blocked programs, and incomplete runs.

Phase 3 completed with 87 passing unit/component tests. Eight production browser checks ran
the existing workspace/source checks plus two simulation scenarios on desktop
and mobile. They exercise stepping, reverse static updates, local references,
keyboard timeline seeking, Play/Pause/speed, aliasing, output, source edits,
blocked loops, null-access diagnostics, and reset. Browser tests use one worker
to keep memory use bounded and capture runtime screenshots for visual review.

Phase 4 completed with 99 unit/component tests and 12 production browser
checks. Domain tests cover alias targets, null/missing references, selection owner
identity, current-snapshot inspector facts, and event targeting. Workspace tests
exercise mutation/reversal, missing selection, frame order/return, keyboard
selection, static/source separation, rerun/reset, and stale-source highlighting.

The added desktop/mobile browser scenarios compare SVG endpoints to real DOM
anchors before and after resizing, confirm aliases share one object, follow
reference-to-null transitions, and inspect through keyboard controls. They check
Monaco decoration position against the actual source line, the plain-text marked
excerpt, stale-source clearing, and reduced-motion animation suppression.
Reference-map and source-highlight screenshots are saved for visual review.

Phase 5 brings the total to 108 unit/component tests and 16 production browser
checks. Every supported teaching example is executed through the actual simulator
and independently analyzed for declarations, with expected output checked.
Unsupported arrays must produce no runtime state; the null-access lesson must
retain only the valid prefix. Workspace tests cover preview without replacement,
edit confirmation/cancellation and focus, loading/reset, reopening collapsed
diagnostics, and recovery through a supported program.

The new browser scenario verifies the skip link, native chooser arrow keys and
Tab/Enter activation, replacement prompt, loaded-example restoration, failure
recovery, supported-help disclosure, memory-tab keys, focused control styling,
representative text contrast pairs, and 320px/768px layouts. It fails on browser
console errors as well as uncaught exceptions. This is a targeted accessibility
review, not a complete audit.

A performance scenario runs a 48-object/244-step supported program four times
per viewport, verifies final output, 48 live arrows, and reversal, and attaches
raw interaction timings as JSON. Timing thresholds are deliberately absent;
results include automation overhead and mobile viewport emulation is not physical
phone hardware. See [QUALITY.md](QUALITY.md) for observations and reproduction.
On constrained machines, run the unit suite and production build sequentially.

JVM-backed execution/integration tests remain future work. These tests establish
the documented educational subset, not arbitrary Java execution or compiler
compatibility.

## Unit tests — domain

Test:
- Static versus instance field classification.
- Class and method summary extraction.
- Supported/unsupported syntax diagnostics.
- Object allocation event creation.
- Stable object identity.
- Local reference assignment.
- Aliasing (two references to one object).
- Instance field updates.
- Static field updates.
- Method entry and return.
- Step forward/backward and reset behavior.
- Source revision mismatch after editing code.

## Component tests

Test:
- Editor receives and updates source text.
- Class Data updates when source analysis changes.
- Heap displays the objects in the selected snapshot.
- Stack displays frames and references.
- Timeline controls are disabled at boundaries.
- Selecting an object opens the inspector.
- Unsupported code displays a warning.
- Simulation mode is visible.

## End-to-end tests

Minimum happy path:
1. Open the application.
2. Confirm the starter program is loaded.
3. Run the simulation.
4. Step forward.
5. Confirm a heap object appears.
6. Confirm the local reference points to that object.
7. Step to a static-field update.
8. Confirm Class Data shows the updated static value.
9. Step backward and verify the previous state returns.
10. Reset and verify the initial state.

## Quality checks

Before considering a phase complete, run the available:
- Linter.
- Type checker.
- Unit/component tests.
- Production build.

Do not suppress a failing test or lint rule without understanding and documenting the reason.
