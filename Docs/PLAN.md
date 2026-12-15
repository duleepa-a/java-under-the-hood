# Java-under-hood — Implementation Plan

## Product vision

A single-page learning environment where a user writes Java code on the left and explores a visual, step-by-step model of the program's runtime state on the right.

The initial release focuses on a small, well-defined subset of Java. It is better to support a narrow subset accurately than to claim broad Java support and produce misleading memory diagrams.

## Guiding principles

1. **Correctness before breadth.** Every supported construct must have predictable, tested behavior.
2. **Simulation transparency.** Clearly distinguish simulated execution from actual JVM execution.
3. **Live source overview.** Source edits update class and field information without requiring Run.
4. **Execution timeline.** Run creates a sequence of states; Step controls move through those states.
5. **Separation of concerns.** UI components do not parse Java or mutate runtime state directly.
6. **Readable code.** Prefer explicit types, domain names, and small modules.

---

## Phase 0 — Repository inspection and foundation

- [x] Inspect existing repository and preserve useful code.
- [x] Confirm Node.js/package manager versions and current framework.
- [x] Scaffold or normalize a Next.js App Router + TypeScript project if needed.
- [x] Enable TypeScript strict mode and linting.
- [x] Add a clear folder structure.
- [x] Add this documentation set to the repository.
- [x] Add a basic application shell and responsive layout.
- [x] Confirm lint, type-check, tests, and build commands work.

**Acceptance criteria**
- The project starts locally using documented commands.
- No unnecessary backend, database, authentication, or container orchestration is introduced.
- Main page has a polished shell with editor and visualization placeholders.

## Phase 1 — Frontend experience and visual design

- [x] Create Java-under-hood header and workspace layout.
- [x] Integrate Monaco Editor with Java syntax highlighting.
- [x] Add a starter Java example.
- [x] Create right-side tabs or sections for Heap, Stack, and Class Data.
- [x] Add execution toolbar: Run, Step Back, Step Forward, Reset, and playback control.
- [x] Add a selected-item details panel.
- [x] Add a console/output panel.
- [x] Add responsive behavior for narrower screens.
- [x] Add empty, selected, and disabled states.
- [x] Ensure buttons and controls have real behavior or are visibly disabled.

**Phase 1 implementation notes**
- Memory panels display explicitly labelled fixed sample fixtures, never inferred runtime state.
- Source edits show that samples do not reflect edited code. Source analysis is not implemented.
- Run, stepping, playback, and speed are visibly disabled pending Phase 3.
- Reset preview restores sample visibility, Heap selection, and inspector state without discarding source; Restore example resets source separately.
- Monaco assets and workers are served locally from the installed package. A plain-text fallback is available during load failure.
- Unit/component tests cover state and keyboard interactions. Production browser checks cover Monaco highlighting/editing and sample exploration at desktop and mobile sizes; screenshots were visually reviewed.
- At the end of Phase 1, source analysis and all subsequent phases remained unstarted; see the Phase 2 completion notes below.

**Acceptance criteria**
- Editor and memory workspace are usable together on desktop.
- The layout remains usable on tablet/mobile, using stacked or tabbed panels.
- The interface is keyboard accessible and has visible focus indicators.
- Visual styling is consistent and does not overwhelm the code or memory information.

## Phase 2 — Live source analysis

Implement a deliberately limited source-analysis layer. For the initial frontend-only milestone, use a documented parser strategy. Do not rely on brittle regular expressions as if they were a complete Java parser.

- [x] Define typed source-analysis result models.
- [x] Identify class declarations.
- [x] Identify fields and distinguish `static` from instance fields.
- [x] Identify method and constructor signatures.
- [x] Identify field initializers that the MVP can safely interpret.
- [x] Update class-level overview as the editor content changes.
- [x] Show unsupported syntax and parse/analysis warnings.
- [x] Debounce analysis to avoid excessive work while typing.

**Phase 2 implementation notes**
- A lazy-loaded `java-parser` CST adapter implements a parser-independent typed source-analyzer interface. See [SOURCE_ANALYSIS.md](SOURCE_ANALYSIS.md) for the strategy and exact limitations.
- Class Data now shows live source declarations and initializer text; Heap and Stack remain explicitly labelled fixed samples. Initializers are never presented as runtime values or evaluated as expressions.
- Analysis waits 350 ms after edits, cancels queued work, ignores superseded responses, and hides stale declarations. Empty, loading, invalid, unavailable, and partial states are explicit.
- Diagnostics identify syntax errors and unsupported constructs with source coordinates where available. Inputs are limited to 50,000 UTF-16 code units; no compiler/type resolution or behavioral body analysis is claimed.
- An explicit plain-text mode preserves source and supports touch editing; Monaco remains the highlighted desktop editor.
- Lint, strict type-check, 40 unit/component tests, production build, formatting, and four production browser checks passed. Desktop and mobile screenshots were reviewed.
- At the end of Phase 2, execution controls remained disabled; see the Phase 3 completion notes below.

**Acceptance criteria**
- Editing a class name, field, `static` modifier, or method signature updates the overview.
- Unsupported constructs are reported honestly.
- Source analysis is isolated behind an interface so a real Java parser can replace or extend it.

## Phase 3 — Educational execution simulator

Support only the subset described in `MVP_SCOPE.md`.

- [x] Define a typed event model.
- [x] Define a deterministic simulator interface.
- [x] Parse/interpret supported statements in order.
- [x] Create heap objects for supported `new` expressions.
- [x] Track local variables and object references in stack frames.
- [x] Track instance field assignments.
- [x] Track static field assignments.
- [x] Track method entry and return for supported methods.
- [x] Generate immutable execution snapshots or events.
- [x] Display unsupported statements as explicit simulation limitations.
- [x] Add tests for each supported statement and state transition.

**Phase 3 implementation notes**
- The browser-only adapter validates a deliberately narrow CST-based Java subset and records typed events into immutable memory snapshots. See [SIMULATION.md](SIMULATION.md) for exact supported syntax, defaults, and limits.
- Run records the current source; Step Back/Forward, a keyboard-accessible slider, Play/Pause, and playback speed browse the recording. Reset clears the recording while preserving source.
- Simple runtime tables show the selected heap, stack, and static state, separate from live source declarations. Before Run, labelled demonstration fixtures remain available.
- Source edits pause playback and mark the recording stale. Unsupported syntax blocks a run; failed checks and resource limits expose only an explicitly incomplete prefix with diagnostics. Output belongs to the selected step.
- The starter, void method calls, constructor parameters, static/instance updates, aliases, null, reference reassignment, and basic println are covered. No backend, Java process, compiler, or instrumentation was introduced.
- Lint, strict type-check, 87 unit/component tests, production build, and eight desktop/mobile production browser checks passed. Runtime screenshots were visually reviewed.
- At the end of Phase 3, richer visualization remained planned; see the Phase 4 completion notes below.

**Acceptance criteria**
- Running the starter example produces repeatable steps.
- Step forward/backward changes the displayed state correctly.
- Reset returns to the initial state.
- Object identities remain stable across snapshots.
- Static state changes are reflected in the class data panel.
- The UI clearly says “Simulation” rather than “Actual JVM memory”.

## Phase 4 — Visual memory model

- [x] Render heap objects as cards/nodes with object IDs and instance fields.
- [x] Render references from stack locals to heap objects.
- [x] Render static fields in a class-level state panel.
- [x] Render active stack frames in call-stack order.
- [x] Highlight the current statement and affected memory item.
- [x] Animate object creation and field updates with restrained motion.
- [x] Support selecting an object/reference/field to inspect details.
- [x] Show a short educational explanation for each event.
- [x] Add a legend explaining colors, references, and logical areas.

**Phase 4 implementation notes**
- Stable object cards, active-first frames, and static binding rows render the selected immutable snapshot. Typed selection and inspection follow identity across steps; missing items show an explicit absence message. Selecting pauses playback, and Run/Reset clear selection.
- Stack reference arrows use measured SVG endpoints, update on resize, and converge on one card for aliases. Null and missing targets create no arrows. Static/field references remain inspectable separately; no GC/reachability claims are made.
- Monaco highlights the selected event line and gutter; plain-text mode provides a marked source excerpt. Stale source suppresses highlighting. Affected items have labels/borders, brief transitions respect reduced motion, and the legend explains logical areas.
- Lint, strict type-check, 99 unit/component tests, production build, formatting, and 12 desktop/mobile production browser checks passed. Browser checks verify actual arrow geometry before/after resize, alias/null transitions, source-line position, keyboard inspection, and reduced motion. Desktop/mobile captures were reviewed.
- See [VISUALIZATION.md](VISUALIZATION.md). The simulator subset is unchanged. At the end of Phase 4, quality work remained next; see the Phase 5 completion notes below.

**Acceptance criteria**
- The selected execution step and highlighted source line agree.
- Reference arrows point to the correct object IDs.
- The same object is not duplicated visually between steps.
- The UI never suggests that a local reference variable is the object itself.

## Phase 5 — Quality and usability

- [x] Add unit tests for parser/analysis and simulator.
- [x] Add component tests for execution controls and memory panels.
- [x] Add an end-to-end happy path for the starter example.
- [x] Check keyboard navigation and contrast.
- [x] Add helpful errors for invalid or unsupported input.
- [x] Add sample programs for static fields, constructors, method calls, arrays, and aliasing.
- [x] Document exact supported syntax and known limitations.
- [x] Check performance with a moderately sized example.

**Phase 5 implementation notes**
- Earlier parser, simulator, timeline, and starter coverage is retained. Seven catalog examples add verified static-state, constructor, method-frame, alias/null, unsupported-array, and incomplete-null-access lessons. The arrays example is explicitly a blocked limitation demonstration, not new execution support.
- The responsive chooser previews without editing source. Loading clears the old recording and protects source edits with an inline prompt and managed focus. Restore example uses the loaded lesson; Reset preserves source.
- New runs reopen collapsed output. Typed diagnostic categories retain their original messages/locations and add recovery guidance. Supported-syntax links open the native disclosure.
- Browser checks exercise keyboard entry/selection/cancellation, memory-tab navigation, readable rendered text/background pairs at 4.5:1, narrow layouts, and absence of console errors. This is a targeted review, not an accessibility certification.
- A 3,117-character supported program records 48 objects and 244 timeline steps; repeated recording, final rendering, 48 live arrows, and reversal are checked on desktop/mobile viewport emulation. Raw local timing observations are attached to browser results and summarized in [QUALITY.md](QUALITY.md); no hardware-independent timing claim is made.
- Lint, strict type-check, 108 unit/component tests, production build, formatting, and 16 production browser checks passed. Example chooser screenshots were visually reviewed.
- Exact language boundaries remain in [SIMULATION.md](SIMULATION.md), [SOURCE_ANALYSIS.md](SOURCE_ANALYSIS.md), and [MVP_SCOPE.md](MVP_SCOPE.md). No new dependencies, backend, JVM instrumentation, array execution, or raised resource limits were introduced. Phase 6 remains unstarted and requires a separate execution/sandbox design.

**Acceptance criteria**
- Core behavior is covered by automated tests.
- No console errors in the main workflow.
- Build and lint pass.
- Limitations are visible to users and documented.

## Phase 6 — Real JVM execution (future, separate milestone)

Do not begin this phase until the simulator and UI contracts are stable.

- [ ] Decide between Java Debug Interface (JDI), Java agent instrumentation, or another suitable tracing approach.
- [ ] Create a separate Java execution service.
- [ ] Compile and execute only in an isolated sandbox.
- [ ] Enforce CPU, memory, wall-clock, process, filesystem, and network limits.
- [ ] Design a protocol that converts observed runtime events into the existing domain event model.
- [ ] Handle debug information limitations for local variables.
- [ ] Distinguish observable runtime events from inferred/derived state.
- [ ] Add integration tests with known Java programs.
- [ ] Keep the educational logical model independent of JVM implementation-specific physical layout.

**Acceptance criteria**
- The product clearly indicates whether a run is simulated or JVM-backed.
- Arbitrary code cannot access the host application environment.
- The same frontend state engine can consume simulator or JVM adapter events.

## Phase 7 — Advanced learning modules (future)

- [ ] String interning and string pool examples.
- [ ] Garbage collection and object reachability.
- [ ] Aliasing and shared references.
- [ ] `null` references.
- [ ] Arrays and multidimensional arrays.
- [ ] Inheritance and polymorphism.
- [ ] Static versus instance methods.
- [ ] Multiple threads and per-thread stacks.
- [ ] Class loading and initialization.
- [ ] Heap generations and collector-specific concepts, with implementation labels.

---

## Recommended first Codex task

Complete Phase 0 and Phase 1 only. Create a polished, responsive frontend shell with Monaco Editor, a starter Java example, memory panel placeholders, and working UI state for selecting the Heap/Stack/Class Data tabs. Do not implement a fake general-purpose Java interpreter or claim actual JVM execution.

After Phase 1 is reviewed, proceed to Phase 2.
