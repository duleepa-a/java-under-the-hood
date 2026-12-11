# Code Style and Project Structure

## General principles

- Prefer explicit, descriptive names.
- Keep functions short and single-purpose.
- Keep domain logic independent of React.
- Prefer composition over giant components.
- Avoid premature abstractions.
- Do not use `any`.
- Avoid unexplained abbreviations.
- Keep formatting consistent using the project's formatter/linter.

## TypeScript

- Enable strict mode.
- Use discriminated unions for event types.
- Use `type` or `interface` consistently; choose one convention and follow it.
- Model nullable values explicitly.
- Narrow `unknown` before use.
- Avoid unsafe type assertions. If one is unavoidable, explain why.
- Keep public domain types in a discoverable domain/types module.

## React

- Use function components.
- Keep state close to where it is used unless shared coordination is necessary.
- Extract complex behavior into hooks or application services.
- Keep derived values derived; do not duplicate them in state.
- Use stable keys for rendered collections.
- Avoid effects for values that can be computed during render.
- Do not place parsing or simulation logic inside UI components.

## Naming

- Components: `PascalCase`, e.g. `HeapObjectCard`.
- Hooks: `useCamelCase`, e.g. `useExecutionTimeline`.
- Functions/variables: `camelCase`.
- Types: `PascalCase`.
- Constants: descriptive `UPPER_SNAKE_CASE` only for true constants.
- Files: prefer `kebab-case.ts` / `kebab-case.tsx`.

## Folder rules

- `components/` contains reusable presentation components.
- `features/` contains feature-specific domain/application/infrastructure logic.
- `lib/` contains small shared utilities and configuration.
- `types/` contains only genuinely shared types; avoid turning it into a dumping ground.
- Keep feature-specific types inside their feature when possible.

## Styling

- Use a consistent spacing and typography scale.
- Prefer design tokens/CSS variables over scattered arbitrary values.
- Use a restrained color system:
  - Heap: blue
  - Stack: teal/green
  - Class Data: violet
  - Warnings: amber
  - Errors: red
- Ensure labels and icons accompany colors.
- Keep animation subtle and respect reduced motion.

## Comments

Good comments explain:
- Why a decision exists.
- A Java/JVM limitation.
- A non-obvious algorithm.
- A workaround and its removal condition.

Avoid comments that simply restate the code.
