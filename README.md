# JVM Lens

**See what happens behind your Java code.**

JVM Lens is an educational web application for exploring Java's runtime behavior. Users write Java code in an editor, inspect a live class/field overview, and step through a program while a visual model shows objects, references, stack frames, and static state.

> Accuracy principle: JVM Lens visualizes a simplified *logical model* of JVM execution. It must not claim to display exact physical memory addresses or imply that all JVM implementations store runtime data identically.

## Product goals

- Make core Java memory concepts easier to understand.
- Keep the code editor and memory view visible together.
- Update class and field information as source code changes.
- Let users step through supported examples and inspect each state transition.
- Keep the implementation readable, modular, typed, and testable.

## Documentation

- [AGENTS.md](./AGENTS.md) — instructions for Codex and contributors.
- [PLAN.md](./PLAN.md) — phased implementation roadmap and acceptance criteria.
- [ARCHITECTURE.md](./ARCHITECTURE.md) — system boundaries and data flow.
- [MVP_SCOPE.md](./MVP_SCOPE.md) — what the first release does and does not support.
- [UI_SPEC.md](./UI_SPEC.md) — screen layout and interaction requirements.
- [MEMORY_MODEL.md](./MEMORY_MODEL.md) — terminology and visualization semantics.
- [CODE_STYLE.md](./CODE_STYLE.md) — code quality and folder conventions.
- [TESTING.md](./TESTING.md) — test strategy.
- [CODEX_PROMPT.md](./CODEX_PROMPT.md) — initial prompt to give Codex.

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
