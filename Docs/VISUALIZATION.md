# Phase 4 recorded memory visualization

## Recorded state, not inferred memory

The presentation consumes the selected immutable `ExecutionStep`. It does not
parse source, evaluate Java, infer values from display strings, or change the
simulator's supported subset. Domain helpers under `features/memory/domain/`
derive reference identities, affected items, and inspector details from typed
bindings and events. Rendering lives in focused `components/memory/` components.

Heap cards render each recorded object exactly once, keyed by its educational
identity. Instance fields stay inside the owning card. Stack frames render in
reverse recording order so the active invocation is first. Class Data keeps
recorded static state separate from the current live declaration overview.

## Reference map

The Heap view draws active stack bindings—including receiver `this` bindings—to
their actual recorded heap targets. Each binding has its own source identity
(`frameId` plus binding name). Aliases therefore produce several arrows to one
object card, rather than copies of the object. Null, primitive, inline String,
and omitted-argument values do not create arrows. Missing targets are never
invented. Arrows disappear when their binding becomes null or its frame returns.

The map intentionally draws **stack references only**. Static and instance-field
references remain selectable in their respective views, and the object inspector
lists direct incoming locals, fields, and static references. The map is not a
complete reachability or garbage-collection analysis. An object with no drawn
arrows stays visible and is not labelled collected or unreachable.

SVG connectors are decorative; the source buttons and target cards provide the
same identities as accessible text. Geometry is measured from rendered HTML
anchors, updated with `ResizeObserver` and window resize events, and cleared for
superseded reference sets. A two-column map becomes a stacked map in narrow
containers. Stacked connectors use a side gutter, and the graph viewport scrolls
when necessary without widening the page. No layout, graph, or animation package
was added.

## Selection and inspection

Objects, instance fields, static fields, frame headings, local/parameter rows,
and reference-source buttons are keyboard-operable. Selecting an item pauses
playback. Selection is typed by object/frame identity or binding owner plus name;
same-named bindings in different frames or objects cannot collide.

The recorded inspector derives values afresh for every selected snapshot. It
explains the difference between an object and a reference, null, inline Strings,
omitted inputs, frame locals/parameters, and shared logical static state. It never
supplies physical addresses or JVM object-size claims.

Selection persists by identity while stepping and changing memory tabs. If an
item has not yet been created, or its frame has returned, the inspector says it
is not present at that step. It never displays the last known value as current.
Stepping back to a state containing the identity restores its details. Clear
selection is explicit; Reset and a new Run clear recorded selection.

## Event and source feedback

Allocation, frame entry, local binding, instance/static assignment, and class
preparation have labelled feedback derived from their event type and target
identity. A returned frame is explained as removed rather than rendered as a
live frame. The timeline retains each event's short explanation and source line.

Monaco uses a decoration collection to highlight the recorded event's source
line and gutter. Revealing a line is immediate and does not move keyboard focus.
Plain-text mode shows an accessible highlighted excerpt for the same recorded
line, without moving the editing caret. Step 0, Reset, blocked runs, and source
that differs from the recorded version have no execution-line highlight.

Source edits preserve the earlier recording and its inspection state, with the
existing stale-source warning. Memory feedback still describes that selected
recording; source highlighting is suppressed until text matches the recording
again or a new Run is recorded. Live source declarations remain independent.

## Motion and semantics

Object/frame entry and affected values use short opacity/color transitions.
Layout positions are not animated, so connector endpoints remain attached.
Animation runs only under `prefers-reduced-motion: no-preference`. Labels, borders,
and the legend communicate selection and affected items without relying on color
or animation alone.

The logical model and Phase 3 limits are unchanged: Strings are inline,
`main`'s args array is omitted, stack frames are conceptual, and class data is
not a physical memory segment. See [MEMORY_MODEL.md](MEMORY_MODEL.md) and
[SIMULATION.md](SIMULATION.md).

## Verification

Domain tests cover aliases, absent/null targets, owner identity, current-snapshot
inspection, direct references, and event targeting. Component tests cover field
inspection across mutation/reversal, missing identities, static/source separation,
frame order and return, keyboard selection, and stale source.

Production browser checks compare actual SVG endpoints with rendered source and
object anchors before/after resizing, exercise alias-to-null transitions, verify
one card per object, check the source highlight's position against the selected
code line, inspect through keyboard controls, and verify reduced-motion behavior.
The existing editor, live-analysis, and simulator workflows remain covered.
