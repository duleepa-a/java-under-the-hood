# AGENTS.md — Instructions for Coding Agents

## Mission

Build Java-under-hood: a polished, educational Java memory visualization web application. Prioritize correctness, maintainability, accessibility, and a clear separation between source analysis, execution events, memory-state reduction, and rendering.

## Before changing code

1. Read `README.md`, `PLAN.md`, `ARCHITECTURE.md`, `MVP_SCOPE.md`, `MEMORY_MODEL.md`, and `UI_SPEC.md`.
2. Inspect the existing repository before creating or replacing files.
3. Preserve useful existing work. Do not overwrite files blindly.
4. State the implementation phase you are working on and keep changes within that phase unless a dependency requires otherwise.

## Non-negotiable engineering rules

- Use TypeScript strict mode. Avoid `any`; use `unknown` and narrow it when needed.
- Keep components small and focused. Separate UI, domain logic, parsing/analysis, and state management.
- Use descriptive names. Prefer readable code over clever abstractions or overly compact syntax.
- Do not put the entire application in one page component.
- Do not use fake data without labelling it as sample/demo data.
- Do not claim to execute arbitrary Java unless a real Java runtime is actually connected.
- The initial MVP may use a deterministic simulator for a deliberately limited subset of Java. The UI must clearly label this as a learning simulation.
- Never represent the method area as a literal physical memory segment or claim exact JVM implementation details.
- Do not run user-submitted Java directly on the web application server. Any future real execution must use an isolated, resource-limited sandbox.
- Do not expose secrets, environment variables, stack traces, or internal server details to the browser.
- Use semantic HTML, keyboard-accessible controls, visible focus states, and appropriate labels.
- Handle empty, loading, invalid-code, and runtime-error states deliberately.
- Add or update tests for domain behavior and important UI interactions.
- Keep comments useful: explain intent, constraints, and non-obvious behavior, not obvious syntax.
- Do not add placeholder buttons that do nothing. If a feature is not implemented, disable it and label it as planned.
- Avoid unnecessary abstractions, premature microservices, databases, authentication, and deployment complexity in the MVP.

## Expected workflow

1. Inspect repository and report what exists.
2. Propose a concise implementation sequence.
3. Implement the smallest complete vertical slice.
4. Run lint, type-check, tests, and production build where scripts exist.
5. Fix errors rather than suppressing them.
6. Summarize files changed, functionality delivered, commands run, and known limitations.
7. Update `PLAN.md` checkboxes only when work is actually complete.

## Git and file hygiene

- Do not delete user files or rewrite project configuration without reason.
- Do not commit unless explicitly asked.
- Do not add generated build output, `node_modules`, secrets, or local IDE files.
- Keep documentation in Markdown and update it when behavior or architecture changes.
