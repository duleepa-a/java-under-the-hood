# Phase 5 quality and usability

## Example programs

The example chooser previews a description and a concrete observation to look
for before replacing source. Choosing an option alone does not edit the program.
Load example clears the prior recording and selection, loads source, and returns
the memory explorer to Heap. It never runs automatically.

If source differs from the loaded example, an inline replacement prompt focuses
Keep editing. Cancel preserves source and recording; Replace source explicitly
loads the chosen example. Both return focus to Load example. Reset preserves
the loaded source; Restore example restores the currently loaded example.
Reloading the page returns to the Student starter. Drafts are not persisted.

The typed catalog lives in `features/examples/application/example-programs.ts`.
The UI and catalog contain no interpreter logic. Tests execute every supported
example through the actual simulator and independently analyze its declarations.

| Example | Status | Expected result |
| --- | --- | --- |
| Objects & static fields | Supported | Two Student objects; shared university becomes MIT |
| Shared static state | Supported | Two instance calls read class-qualified name; output UCSC, then MIT |
| Constructor parameters | Supported | Book.title changes from null to Java basics |
| Method calls & frames | Supported | Lamp.turnOn updates on; output true |
| Aliasing & null | Supported | One Note object, two aliases, then one null; output Shared |
| Arrays: current limitation | Unsupported | Blocked with a diagnostic and no runtime states |
| Null access: incomplete run | Stops early | Runtime diagnostic with only the valid prefix recorded |

The arrays lesson satisfies the sample-program requirement by demonstrating the
current boundary. It does **not** add array execution support. Extending the
language requires its own model, parser, simulator, visualization, and tests.

## Diagnostics and recovery

A new Run opens Output & diagnostics, including when the user previously
collapsed it. Users can collapse the new result again. Diagnostics retain their
kind and source coordinates, with recovery guidance for invalid, unsupported,
runtime, and resource-limit failures. No internal exceptions are displayed.

The supported-syntax links target content inside the native details element.
Following a link opens that disclosure through native fragment navigation.
Source diagnostics and runtime output remain separate. The exact language and
recording limits remain documented in [SIMULATION.md](SIMULATION.md).

## Accessibility review

Production browser checks exercise the skip link, main landmark focus, native
example select with arrow keys, Tab to Load example, Enter activation, replacement
prompt/cancel focus, and memory-tab Home/End navigation. Existing checks cover
keyboard timeline seeking and item inspection. Summary and main focus indicators
are explicit; other controls retain the shared visible-focus style.

The checked rendered text/background pairs meet a 4.5:1 contrast threshold:
example labels/descriptions/status/select, enabled action buttons, panel headings,
simulation notice, memory tabs, object headings, binding rows, inspector copy, and
enabled editor actions. The helper follows opaque ancestor surfaces and rejects
partially transparent surfaces rather than guessing. It is a targeted regression
check, not a full accessibility certification or screen-reader audit.

Desktop and mobile example-picker captures were visually reviewed. Browser
checks also cover 320px and 768px page widths without horizontal overflow.
Motion preferences and reference geometry retain Phase 4 coverage. Monaco's
mobile limitation remains visible in the documentation; plain text is available
for touch editing.

## Performance observation

The production browser suite generates a straight-line program with 48 objects,
48 field writes, and one output line: 3,117 source characters, 244 timeline steps
(245 snapshots including Step 0). This stays within the existing simulator bounds.
Four runs check recording, end-state rendering, 48 reference arrows before main
returns, and reversing to an empty initial state.

Observed on 12 December 2026 with installed Chrome on Windows:

| Measured interaction | Desktop | Mobile viewport emulation |
| --- | --- | --- |
| First Run, including lazy adapter load | ~209 ms | ~203 ms |
| Subsequent Run actions | ~53–63 ms | ~48–53 ms |
| Seek to final state, including 48 rendered cards | ~62–88 ms | ~50–62 ms |

These are local end-to-end Playwright observations, including automation and UI
waits. They are not isolated parser timings, physical-phone results, a benchmark
across devices, or a portable performance guarantee. Repeat runs vary with machine
load. Each performance test attaches raw timings, counts, and user agent as JSON.
There is no timing threshold that would make slower CI machines fail spuriously.

Parsing and simulation remain synchronous after lazy loading. The current
bounded workload did not justify a worker adapter or graph virtualization; larger
programs and slower physical devices need separate measurement before expanding
the limits. No limits were raised in this phase.

## Reproduce

Run the checks in README order, building before browser tests. Use one browser
worker as configured. On constrained machines, run the unit suite and production
build sequentially to avoid competing for CPU and memory.

```sh
npm test
npm run build
npm run test:browser -- e2e/quality.spec.ts
```

The browser runner starts a dedicated production server on port 3100. Select
installed Chrome with `PLAYWRIGHT_CHANNEL=chrome` when needed; see the README's
PowerShell command. Captures, timing attachments, and retained failure traces
are written to ignored test output. JVM-backed integration and arbitrary-Java
compatibility remain outside this milestone.
