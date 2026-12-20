# UI Specification

## Product identity

Name: **Java-under-hood**

Tagline: **See what happens behind your Java code.**

Visual direction: minimalist Neo-Brutalist / indie zine, with warm paper, dark ink, square outlines, small offset shadows, and bold editorial typography. Use light pink, sky blue, mint, lilac, and yellow panels. Keep the editor and diagrams clear; avoid decorative imagery, gradients, and motion that competes with code. Monaco uses a matching light theme.

## Desktop layout

A full-height workspace:

```text
┌──────────────────────────────────────────────────────────────────────┐
│ Java-under-hood      Example: Student       Simulation       Run  Reset     │
├──────────────────────────────┬───────────────────────────────────────┤
│ CODE EDITOR                  │ MEMORY VISUALIZER                      │
│                              │ [Heap] [Stack] [Class Data]            │
│                              │                                       │
│ Java source                  │ Selected memory view                  │
│                              │                                       │
│                              │                                       │
├──────────────────────────────┤                                       │
│ OUTPUT / DIAGNOSTICS         │                                       │
├──────────────────────────────┴───────────────────────────────────────┤
│ Timeline:  ◀  Step 1 / 8  ▶     Play   Speed                          │
└──────────────────────────────────────────────────────────────────────┘
```

The exact proportions can be adjusted, but code and memory visualization should be visible together on typical desktop screens.

## Header

Include:
- Java-under-hood wordmark.
- Current example/program name.
- Clear mode label: `Simulation` for the initial MVP.
- Run and Reset actions.
- Optional help/about link.

## Editor panel

- Monaco Editor with Java syntax highlighting.
- Starter code loaded by default.
- Line numbers.
- Basic editor settings (font size and word wrap may be simple).
- Highlight current execution line when a timeline step is selected.
- Do not build a full IDE: no file explorer, extensions, terminal shell, or project management in MVP.

## Memory panel

Use tabs:
1. **Heap** — objects and instance fields.
2. **Stack** — active frames and local variables/references.
3. **Class Data** — class declarations, static fields, and method metadata summary.

The Class Data tab should be described as a logical class-level view, not a physical memory segment.

### Heap view

- Display each object with a stable ID such as `Student #1`.
- Show class name and instance fields.
- Differentiate primitive values from object references.
- Show reference relationships clearly.
- Empty state: explain that no objects have been created yet.
- Selection opens an inspector.

### Stack view

- Show thread name, initially `main`.
- Display stack frames in call-stack order.
- Show method name, parameters, and supported local variables.
- Render object locals as references to heap object IDs.
- Explain that each thread has its own JVM stack.

### Class Data view

- Show classes discovered in current source.
- Show static fields and their current execution values.
- Show method signatures as class-level metadata summaries.
- Separate declared initial/source values from current run values if needed.
- Explain that JVM implementation details vary.

## Execution controls

- Run: start a new simulation for the current source.
- Step Back: select previous recorded state.
- Step Forward: select next recorded state.
- Play/Pause: autoplay recorded states at a chosen speed.
- Reset: return to the initial state or clear the current run, with consistent semantics.
- Disable controls when no execution timeline exists or at boundaries.
- Display current step number and total steps.
- Keep controls keyboard accessible.

## Timeline and explanation

Each step should show:
- Source line or statement.
- Event description.
- Affected memory region.
- A concise plain-language explanation.

## Output and diagnostics

- Separate program output from analysis/simulation diagnostics.
- Use readable, non-technical error messages where possible.
- Never hide unsupported syntax.
- Do not display raw backend stack traces to the user.

## Responsive behavior

Desktop:
- Side-by-side editor and memory panels.
- Output below editor or in a collapsible bottom panel.

Tablet/mobile:
- Use tabs or a stacked layout.
- Keep editor and memory views accessible without horizontal overflow.
- Execution controls should remain easy to reach.

## Accessibility

- Semantic landmarks and headings.
- Labels for icon-only buttons.
- Keyboard navigation for tabs and controls.
- Visible focus states.
- Sufficient contrast.
- Do not communicate state through color alone.
- Respect reduced-motion preferences.

## Implemented example workflow

The Phase 5 chooser previews a lesson before Load example replaces source and
clears the recording. An inline prompt protects edits and returns focus to Load
example after cancellation or replacement. The loaded lesson appears in the
workspace heading and file label; Restore example restores that lesson.
Unsupported arrays and an incomplete null-access lesson are labelled explicitly.
A new Run reopens diagnostics, with recovery guidance and a link that opens the
supported-syntax disclosure. See [QUALITY.md](QUALITY.md) for verified flows.
