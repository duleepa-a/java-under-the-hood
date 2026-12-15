# Initial Codex Prompt — Java-under-hood

You are implementing **Java-under-hood**, an educational Java memory visualization web application.

Read `AGENTS.md`, `README.md`, `PLAN.md`, `ARCHITECTURE.md`, `MVP_SCOPE.md`, `UI_SPEC.md`, `MEMORY_MODEL.md`, `CODE_STYLE.md`, and `TESTING.md` before coding. Treat these documents as the product and engineering requirements.

## First task

Implement **Phase 0 and Phase 1** from `PLAN.md` only.

The goal is a polished, responsive frontend foundation with:
- A Java-under-hood header and clear `Simulation` mode label.
- A Monaco Java code editor on the left.
- A starter Java example involving a `Student` class, a static field, instance fields, object creation, and a static-field update.
- A right-side memory panel with Heap, Stack, and Class Data tabs.
- A bottom output/diagnostics area.
- Execution controls for Run, Step Back, Step Forward, Play/Pause, and Reset.
- A coherent dark developer-tool visual design.
- Responsive layout for desktop and smaller screens.
- Accessible controls and visible keyboard focus.

For this phase, the memory panels may use clearly labelled sample/placeholder data. Do not claim that the code is actually executed. Do not implement a general-purpose Java parser, interpreter, JVM instrumentation, backend, database, login system, or arbitrary code execution.

## Design direction

The application should look like a carefully designed developer tool, not a generic admin dashboard.

- Dark-first interface.
- Clean typography and consistent spacing.
- Restrained blue, teal, and violet accents.
- Strong visual hierarchy between editor, memory regions, and execution controls.
- Use cards and borders sparingly.
- Make the code editor and memory view the main focus.
- Avoid excessive gradients, neon effects, decorative charts, and unnecessary dashboard widgets.
- Use a small set of reusable UI components and design tokens.

## Technical direction

- Use Next.js App Router, React, and TypeScript strict mode.
- Use Tailwind CSS if it is already present or is the chosen project styling system.
- Integrate Monaco Editor using a maintained React wrapper.
- Use client components only where browser interaction is needed.
- Keep editor state and selected memory tab in small, understandable state modules.
- Create a clear feature-oriented folder structure based on `ARCHITECTURE.md`.
- Use current compatible stable package versions.
- Avoid unnecessary dependencies.
- Do not use `any`.
- Do not put all UI and state logic in `page.tsx`.

If the repository already contains a project, inspect it and adapt rather than replacing it blindly. If it is empty, scaffold the project cleanly.

## Starter Java example

Use a small, readable example similar to:

```java
class Student {
    static String university = "UCSC";

    String name;

    Student(String name) {
        this.name = name;
    }

    public static void main(String[] args) {
        Student s1 = new Student("Alice");
        Student s2 = new Student("Bob");

        Student.university = "MIT";
    }
}
```

The code is an illustrative starter example only in Phase 1.

## Implementation expectations

1. Inspect the repository and report its current state.
2. Briefly outline the files and components you intend to create.
3. Implement the Phase 0/1 vertical slice.
4. Keep components small, named clearly, and human-readable.
5. Add useful comments only where they explain intent or non-obvious decisions.
6. Add basic tests for any meaningful state logic you introduce.
7. Update documentation if implementation choices differ from the plan.
8. Run lint, type-check, tests, and production build where available.
9. Fix errors and report any remaining limitations.

## Acceptance criteria

- The app starts locally with documented commands.
- The editor displays Java syntax highlighting and the starter program.
- The memory tabs switch correctly.
- The execution controls have meaningful behavior or are disabled with a clear explanation; no dead buttons.
- The layout is polished on desktop and usable on smaller screens.
- The codebase has a sensible folder structure and no giant monolithic component.
- TypeScript strict mode is enabled.
- Lint, type-check, tests, and build pass, or any existing blockers are clearly reported.
- The UI does not claim to show actual JVM execution or physical memory.

## Important

Do not continue into Phase 2 or later without first presenting the completed Phase 1 result and its limitations. Keep the code easy for a human developer to understand and extend.
