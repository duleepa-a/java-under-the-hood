# JVM Lens

**See what happens behind your Java code.**

JVM Lens is an educational web application for exploring Java's runtime behavior. Users write Java code in an editor, inspect a live class/field overview, and step through a program while a visual model shows objects, references, stack frames, and static state.

> Accuracy principle: JVM Lens visualizes a simplified _logical model_ of JVM execution. It must not claim to display exact physical memory addresses or imply that all JVM implementations store runtime data identically.

## Current milestone: Phase 0 and Phase 1

The frontend foundation is implemented. The editor is editable and memory tabs,
sample inspection, sample visibility, output collapse, and preview reset work.
Memory data is a fixed, explicitly labelled illustration, independent of editor
content. Java source is not analyzed, compiled, or executed yet. Run, stepping,
playback, and speed controls are disabled and labelled as planned.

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

## Checks

```sh
npm run lint
npm run typecheck
npm test
npm run build
npm run format:check
```

Browser checks cover the real Monaco editor and sample exploration at desktop and
mobile sizes. Build first, then run:

```sh
npx playwright install chromium
npm run test:browser
```

Alternatively, use an installed Chrome browser in PowerShell:

```powershell
$env:PLAYWRIGHT_CHANNEL = "chrome"
npm run test:browser
```

Playwright starts a local production server automatically. Screenshots and failure
traces are written to the ignored `test-results/` directory.

## Project structure

```text
src/app/                         App Router entry points and design tokens/styles
src/components/layout/           Header and workspace composition
src/components/editor/           Monaco integration and editor chrome
src/components/memory/           Tabs, sample presentation, and inspector
src/components/execution/        Planned execution controls and diagnostics
src/features/workspace/application/  Small coordinating state hook
src/features/memory/domain/      Typed preview presentation models
src/features/memory/application/ Explicit static sample fixtures
src/lib/constants/               Starter source
e2e/                             Real-browser workspace checks
scripts/                         Local Monaco asset preparation
Docs/                            Product and engineering specifications
```

The page entry point stays small. Components do not analyze Java or infer runtime
facts. No parser, simulator, event reducer, backend, or JVM instrumentation has been
introduced. Feature folders will grow only as those responsibilities are needed.

Reset preview restores the Heap tab, sample visibility, and empty selection while
preserving edited source. Restore example explicitly replaces the editor content
with the starter program. Source is held in memory and is lost on page reload.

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

## Next: Phase 2

Define framework-independent source-analysis models and a replaceable analyzer
interface. Choose and document a parser strategy for the deliberately limited
subset, then add debounced class, field, constructor, and method summaries with
explicit unsupported-syntax diagnostics. Live declarations must remain separate
from execution state. The simulator and execution timeline belong to Phase 3.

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
