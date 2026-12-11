# Testing Strategy

## Goals

Tests should protect the educational correctness of the memory model, not merely check that components render.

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
