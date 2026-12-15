# Architecture

## High-level design

Java-under-hood should be organized around a one-way data flow:

```text
Java source text
      |
      +--> Source Analyzer ------------------> Class/field overview
      |
      +--> Execution Adapter --> Events --> State Reducer --> Memory UI
```

The source analyzer and execution adapter are separate. Source analysis runs while the user edits. Execution begins only when the user presses Run.

## Layers

### 1. Presentation layer

Responsible for:
- Editor and workspace layout.
- Execution controls.
- Heap, stack, and class-level panels.
- Selection and details views.
- Error, warning, and explanatory messages.

It must not contain Java parsing or simulator logic.

### 2. Application layer

Responsible for:
- Coordinating source analysis.
- Starting and resetting runs.
- Advancing or reversing the selected timeline step.
- Selecting objects, frames, and fields.
- Exposing state to UI components.

Use small hooks or state modules with clear responsibilities. Avoid a giant global store unless the application actually needs one.

### 3. Domain layer

Contains framework-independent types and logic:
- Source-analysis models.
- Memory-state models.
- Execution events.
- Simulator interfaces.
- State reducer.
- Supported-language rules.

This layer should be testable without rendering React components.

### 4. Infrastructure layer

Contains adapters:
- Initial deterministic educational simulator.
- Future Java parser service/library.
- Future JVM execution API client.
- Future event stream transport.

The UI should depend on interfaces rather than concrete implementations.

## Suggested folder structure

```text
java-under-hood/
├── AGENTS.md
├── README.md
├── PLAN.md
├── ARCHITECTURE.md
├── MVP_SCOPE.md
├── UI_SPEC.md
├── MEMORY_MODEL.md
├── CODE_STYLE.md
├── TESTING.md
├── CODEX_PROMPT.md
├── package.json
├── tsconfig.json
├── next.config.ts
├── public/
│   ├── favicon.ico
│   └── ...
└── src/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx
    │   ├── globals.css
    │   └── (workspace)/
    │       └── ...
    ├── components/
    │   ├── layout/
    │   │   ├── app-header.tsx
    │   │   └── workspace-layout.tsx
    │   ├── editor/
    │   │   ├── java-editor.tsx
    │   │   └── editor-toolbar.tsx
    │   ├── execution/
    │   │   ├── execution-toolbar.tsx
    │   │   ├── execution-timeline.tsx
    │   │   └── program-output.tsx
    │   ├── memory/
    │   │   ├── memory-panel.tsx
    │   │   ├── heap-view.tsx
    │   │   ├── heap-object-card.tsx
    │   │   ├── stack-view.tsx
    │   │   ├── stack-frame-card.tsx
    │   │   ├── class-data-view.tsx
    │   │   ├── reference-edge.tsx
    │   │   └── item-inspector.tsx
    │   └── ui/
    │       └── ...
    ├── features/
    │   ├── source-analysis/
    │   │   ├── domain/
    │   │   ├── application/
    │   │   └── infrastructure/
    │   ├── execution/
    │   │   ├── domain/
    │   │   ├── application/
    │   │   └── infrastructure/
    │   └── memory/
    │       ├── domain/
    │       ├── application/
    │       └── infrastructure/
    ├── lib/
    │   ├── constants/
    │   └── utils/
    └── types/
        └── ...
```

This is a target structure, not a requirement to create empty folders. Create files when they have a real responsibility.

## Domain boundaries

### Source analysis

Input: Java source string.

Output: parsed class summaries, fields, methods, warnings, and diagnostics.

It must not mutate execution state.

### Execution adapter

Input: source string and run options.

Output: a sequence of typed events or snapshots plus console output and diagnostics.

For the first milestone, the adapter is a deterministic educational simulator. It supports only the documented subset.

### Memory state reducer

Input: initial memory state + one execution event.

Output: a new memory state.

Prefer immutable state transitions so stepping backward/forward is reliable. Either store snapshots or store events and derive snapshots. For an MVP, storing snapshots is acceptable if the sample programs remain small.

### Visualization

Input: read-only analysis results and selected memory snapshot.

Output: visual panels. It must not infer runtime facts independently from display strings.

## Event model direction

Example conceptual event types:

```ts
type ExecutionEvent =
  | { type: "CLASS_INITIALIZED"; classId: string }
  | { type: "OBJECT_ALLOCATED"; objectId: string; classId: string }
  | { type: "FIELD_UPDATED"; objectId: string; fieldName: string; value: RuntimeValue }
  | { type: "STATIC_FIELD_UPDATED"; classId: string; fieldName: string; value: RuntimeValue }
  | { type: "LOCAL_VARIABLE_UPDATED"; frameId: string; name: string; value: RuntimeValue }
  | { type: "METHOD_ENTERED"; frame: StackFrame }
  | { type: "METHOD_RETURNED"; frameId: string }
  | { type: "STATEMENT_COMPLETED"; sourceLine: number; description: string };
```

Refine this model when implementing. Keep event payloads typed and explicit. Do not use arbitrary untyped JSON as the internal domain model.

### Implemented Phase 3 contract

The conceptual event sketch above is implemented in
`src/features/execution/domain/execution.ts` as `CLASS_PREPARED`,
`OBJECT_ALLOCATED`, `METHOD_ENTERED`, `METHOD_RETURNED`, `LOCAL_ASSIGNED`,
`FIELD_ASSIGNED`, `STATIC_ASSIGNED`, and `OUTPUT_WRITTEN`. Events include explicit
typed bindings/values, source coordinates, and explanations. No separate
statement-completed event is needed: each recorded mutation carries its own
location and description. Step 0 contains empty memory and no event.

`ExecutionAdapter.simulate(source)` returns a complete, blocked, or incomplete
recording with typed steps and diagnostics. A pure memory reducer creates
immutable snapshots, so backward navigation selects prior state without rerunning
or undoing source statements. The application controller owns the recorded source
revision, selected step, playback, speed, and cancellation of superseded runs.

The Java adapter lowers validated CST declarations/statements into a limited
typed program model, then records bounded execution events. Parser policy,
method/statement/expression readers, runtime value checks, binding resolution,
and event recording have separate modules. Shared CST helpers live in
`src/lib/java/`; source analysis and execution remain independent features.

Presentation receives recording state through `useExecution`. Runtime tables
display the selected snapshot; live Class Data continues to describe current
source independently. All Java processing happens in the browser. No backend or
instrumentation was introduced. See [SIMULATION.md](SIMULATION.md) for the exact
language subset and model boundaries.

## Implemented Phase 4 presentation

Focused components under `components/memory/` render object cards, active-first
frames, static bindings, reference sources/edges, and a recorded inspector.
Pure helpers under `features/memory/domain/` derive typed selections, direct
references, affected identities, and current-snapshot inspection facts.

Selection belongs to workspace state and pauses playback. The inspector resolves
identity against each selected snapshot; missing items never retain old values.
Run and Reset clear selection. Live declarations remain independent of recording.

The reference map renders each heap identity once and measures HTML anchors for
decorative SVG paths. Resize observation handles responsive layout changes.
Only stack-binding arrows are drawn; static/field references remain inspectable.
No graph library or reachability inference is involved. Editor decorations use
the selected event location and are suppressed for mismatched source revisions.
Memory and editor-specific styles live beside those components. See
[VISUALIZATION.md](VISUALIZATION.md) for interaction and accessibility details.

## Implemented Phase 5 usability

`features/examples/application/` contains a typed source catalog, independent of
the interpreter. The workspace controller tracks the loaded example and compares
source against it for edit detection. Loading an example resets the recording
and preview; restoring source and resetting execution remain distinct actions.

`components/examples/` owns chooser preview and the inline edit-replacement
prompt. Output collapse is keyed to the current run result, so a new result is
visible without an effect that duplicates execution state. Diagnostic recovery
text is presentation-only and does not alter adapter diagnostics or snapshots.
See [QUALITY.md](QUALITY.md) for behavior and verification.

## Future JVM backend

A future backend may use JDI or Java agent instrumentation. It should translate observations into the same event contract where possible.

Some information may not be available in every execution mode. Mark such data as unavailable rather than inventing it. The UI should indicate the source and confidence of the information.
