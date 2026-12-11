# Testing Strategy

## Goals

Tests should protect the educational correctness of the memory model, not merely check that components render.

## Current Phase 0–2 coverage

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

Simulator, timeline, and JVM-backed happy-path tests below remain future work.
No execution claims are made by the declaration or sample exploration tests.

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
