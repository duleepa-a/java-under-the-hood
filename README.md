# Java-under-hood

**See what happens behind your Java code.**

Java-under-hood is an educational web application for exploring Java's runtime behavior. Users write Java code in an editor, inspect a live class/field overview, and step through a program while a visual model shows objects, references, stack frames, and static state.

> Accuracy principle: Java-under-hood visualizes a simplified _logical model_ of JVM execution. It must not claim to display exact physical memory addresses or imply that all JVM implementations store runtime data identically.

The interface uses a light Neo-Brutalist / indie zine style: warm paper, pastel
panels, dark outlines, offset shadows, bold headings, and a matching light Java
editor. Keyboard focus, reduced motion, and labelled simulation states remain
part of the design.

## Current milestone: Phase 5

Run now records a deterministic educational simulation of a deliberately narrow
Java subset in your browser. Step Forward/Back, Play/Pause, playback speed, and a
keyboard-accessible timeline browse immutable recorded states. Heap and Stack
show objects and frames from the selected state; Class Data separates recorded
static values from live source declarations. Output follows the selected step.

Heap objects now have selectable cards and measured reference arrows from active
stack bindings. Aliases share one target card. Stack shows the active invocation
first, and the inspector explains objects, references, fields, and frames using
the current snapshot. Recorded source lines and affected items are highlighted;
short transitions respect reduced motion. The responsive map draws stack arrows
only, with field/static references available for inspection separately. See
[the visualization contract](Docs/VISUALIZATION.md).

The example chooser now offers lessons for static state, constructors, method
frames, aliasing/null, and explicit failure cases. Previewing does not replace
source; loading protects edits with a replacement prompt and clears the old run.
Restore example uses the loaded lesson. Arrays are labelled unsupported and
demonstrate a blocked run. Failed-run diagnostics reopen the output panel and
explain how to recover. See [quality checks and performance observations](Docs/QUALITY.md).

The starter creates two Student objects, assigns their names through constructor
frames, stores local references, and updates the shared university field. The
simulator also supports initialized int/boolean/String/reference locals, direct
assignments, aliasing/null, same-class void calls, and basic println.

Unsupported programs are blocked with diagnostics. Failed recordings are marked
incomplete. Editing source pauses playback and labels the recording stale until
Run refreshes it. Before Run, Heap lists instance field declarations, Stack lists
callable signatures, and Class Data shows declarations and written initializers.
All Memory groups the three areas by class while editing and shows all three
recorded regions at the selected timeline step after Run.
No Java process, backend, or JVM instrumentation is involved. See the
[exact simulation subset and limits](Docs/SIMULATION.md) and the independent
[live source-analysis strategy](Docs/SOURCE_ANALYSIS.md).

## Run locally

Requires Node.js 22 or newer and npm. Development was verified with Node 22.23.2
and npm 9.9.4. From this repository directory:

```sh
npm ci
npm run dev
```

Open http://localhost:3000. For production, use `npm run build` followed by
`npm start`. No API keys, Java installation, database, or environment file is needed.

Monaco's installed browser assets are copied into `public/monaco` by `postinstall`
and served locally, including workers. This directory is generated and ignored by
Git. If install scripts were disabled, run `node scripts/copy-monaco.mjs` manually.
The editor offers a plain-text fallback while Monaco is loading or unavailable.
The **Use plain-text editor** toggle is also available at any time, with source
preserved between modes. Use plain text for touch editing; Monaco does not
officially support mobile browsers.

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run format:check
```

Browser checks cover the real Monaco editor, live declaration updates,
simulation, reference geometry, inspection, source highlighting, reversible
stepping, playback, output, diagnostics, and sample
exploration at desktop and mobile sizes. Build first,
then run:

```sh
npx playwright install chromium
npm run test:browser
```

Alternatively, use an installed Chrome browser in PowerShell:

```powershell
$env:PLAYWRIGHT_CHANNEL = "chrome"
npm run test:browser
```

Playwright starts a dedicated local production server on port 3100 automatically,
without reusing a development server on port 3000. Screenshots and failure
traces are written to the ignored `test-results/` directory.

## Project structure

```text
src/app/                         App Router entry points and design tokens/styles
src/components/layout/           Header and workspace composition
src/components/editor/           Monaco integration and editor chrome
src/components/examples/         Example chooser and edit-protection prompt
src/components/memory/           Object/frame cards, reference map, tabs, inspectors
src/components/execution/        Timeline, run status, and output
src/components/source-analysis/ Live declarations and source diagnostics
src/features/source-analysis/   Domain contract, debounced hook, Java CST adapter
src/features/execution/         Typed events/reducer, timeline hook, bounded simulator
src/features/examples/          Typed teaching-program catalog
src/features/workspace/application/  Small coordinating state hook
src/features/memory/domain/      Selection, references, inspection, presentation models
src/features/memory/application/ Explicit static sample fixtures
src/lib/constants/               Starter source
src/lib/java/                    Shared CST helpers
e2e/                             Real-browser workspace checks
scripts/                         Local Monaco asset preparation
Docs/                            Product and engineering specifications
```

The page entry point stays small. Components do not analyze Java or infer runtime
facts. Source analysis and simulation use separate adapter interfaces. Typed
execution events produce immutable snapshots through a pure reducer. Parsing,
subset validation, statement/expression lowering, binding access, and recording
have focused modules. No backend or JVM instrumentation has been introduced.

Reset clears the recording and restores the Heap tab and
empty selection while preserving edited source. Restore example explicitly
replaces the editor content with the loaded example. Loading another example
clears the recording and asks before replacing edits. Source is held in memory
and is lost on page reload.

## Dependency choices

The lockfile records compatible stable dependencies. TypeScript 6 is used because
Next.js's ESLint configuration currently requires TypeScript below 6.1. ESLint 9
is retained for compatibility with its React/accessibility plugins; npm reports
that major as deprecated. Revisit both pins when the upstream plugins support the
newer majors. A DOMPurify override selects a patched version for Monaco's
transitive dependency; remove it once Monaco updates its dependency range.
Monaco's prebuilt browser files also embed DOMPurify 3.4.17, which the npm override
does not replace. The clean npm audit describes the installed dependency graph,
not every embedded library. Track the upstream bundle update before introducing
untrusted HTML or Markdown rendering; this frontend renders sample text through
React and source through Monaco.

The Java parser currently pins older Lodash releases. Compatible overrides for
`lodash` and `lodash-es` select patched 4.18.x releases. Revisit these overrides
when the parser updates its dependency pins.

## Next: Phase 6 planning

Phase 5 completes the simulator usability milestone. Any JVM-backed execution
needs a separate tracing/protocol and isolated-sandbox design before implementation.
Arrays and other language extensions also need dedicated simulator work. No
execution service or JVM instrumentation has been introduced.

## Product goals

- Make core Java memory concepts easier to understand.
- Keep the code editor and memory view visible together.
- Update class and field information as source code changes.
- Let users step through supported examples and inspect each state transition.
- Keep the implementation readable, modular, typed, and testable.

## Documentation

- [AGENTS.md](./AGENTS.md) — instructions for Codex and contributors.
- [PLAN.md](./Docs/PLAN.md) — phased implementation roadmap and acceptance criteria.
- [ARCHITECTURE.md](./Docs/ARCHITECTURE.md) — system boundaries and data flow.
- [MVP_SCOPE.md](./Docs/MVP_SCOPE.md) — what the first release does and does not support.
- [UI_SPEC.md](./Docs/UI_SPEC.md) — screen layout and interaction requirements.
- [MEMORY_MODEL.md](./Docs/MEMORY_MODEL.md) — terminology and visualization semantics.
- [CODE_STYLE.md](./Docs/CODE_STYLE.md) — code quality and folder conventions.
- [TESTING.md](./Docs/TESTING.md) — test strategy.
- [SOURCE_ANALYSIS.md](./Docs/SOURCE_ANALYSIS.md) — implemented parser strategy and limits.
- [SIMULATION.md](./Docs/SIMULATION.md) — implemented execution subset, model, and bounds.
- [VISUALIZATION.md](./Docs/VISUALIZATION.md) — recorded reference map, inspection, and source feedback.
- [QUALITY.md](./Docs/QUALITY.md) — examples, accessibility review, recovery, and performance observations.
- [CODEX_PROMPT.md](./Docs/CODEX_PROMPT.md) — initial prompt to give Codex.

## Suggested first implementation

Build a polished frontend MVP with a deterministic, clearly labelled educational execution simulator. Do not pretend that a hand-written simulator supports arbitrary Java. Keep the simulator behind an interface so a real JVM-backed execution adapter can be added later.

## Suggested stack

- Next.js App Router
- React + TypeScript
- Tailwind CSS
- Monaco Editor (`@monaco-editor/react`)
- React Flow (`@xyflow/react`) for object/reference graphs where useful
- Framer Motion for restrained transitions
- Vitest + React Testing Library
- Java/Spring Boot backend in a later phase, if required

Use current stable compatible package versions when scaffolding. Avoid adding dependencies without a clear need.
