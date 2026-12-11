# Phase 3 educational simulator

## What Run means

Run records a deterministic educational simulation in the browser. It does not
compile Java, start a Java process, call a backend, or inspect physical JVM memory.
Source text is parsed as data; it is never evaluated as JavaScript.

Before Run, Heap and Stack are labelled demonstration fixtures. A run replaces
those fixtures with recorded states, starting at **Step 0**, before class
preparation. Step Forward/Back, the keyboard-accessible timeline slider, and
Play/Pause browse the recording. Playback supports 0.5×, 1×, and 2× speeds and
stops at the final state. Program output belongs to the selected state too.

Class Data contains two separate sections after a run: **Recorded static state**
for the selected step, and **Live declarations** from current editor text. For
the starter, the source initializer stays `"UCSC"` while recorded static state
eventually becomes `"MIT"`.

Editing source pauses playback and labels the recording as belonging to an
earlier source version. Manual browsing remains available; Run records the new
source. Reset clears the recording, selection, and diagnostics, restores the
sample preview, and preserves editor content. Restore example changes source
separately. Nothing is persisted across page reloads.

Phase 5 adds a teaching-example chooser. Loading a lesson clears the recording;
Restore example returns to the loaded lesson. An arrays lesson intentionally
demonstrates a blocked run, and a null-access lesson demonstrates an incomplete
prefix. Neither extends this subset. See [QUALITY.md](QUALITY.md).

## Exact supported syntax

- Exactly one ordinary top-level class, optionally `public`, without packages,
  imports, inheritance, annotations, nested types, generics, or initializer blocks.
- Entry point: `public static void main(String[] args)` (the parameter may have
  another name). Its array is displayed as **omitted**, not a fabricated heap
  object. Reading or assigning it is unsupported.
- Values: `int`, `boolean`, `String`, references to the declared class, and `null`.
  Decimal `int` literals, optional unary `+`/`-`, and separators inside decimal
  literals are supported within the signed 32-bit range. There is no arithmetic,
  concatenation, casting, comparison, increment, or compound assignment.
- Strings support direct characters and common quoted escapes: `\\`, `\"`,
  `\'`, `\n`, `\r`, `\t`, `\b`, and `\f`. Unicode/octal/space escape syntax,
  character literals, text blocks, other numeric bases, and other numeric types
  are unsupported.
- Static and instance fields, optionally `public` or `private`, with supported
  literal initializers or no explicit initializer. Comma-separated fields are
  supported. Field initializers cannot refer to other fields, call methods, or
  allocate objects. `final`, `volatile`, and other field modifiers are unsupported.
- Initialized local variables, one per declaration, and direct reassignment.
  Local values are not automatically defaulted. Local modifiers and `var` are
  unsupported. Names shadowing `System` or the declaring class are blocked.
- `new ClassName(simpleArguments)` as an assignment/declaration value, with one
  constructor whose body uses the supported statements. If no constructor is
  declared, a zero-argument default constructor is modeled. Overloads, nested
  allocations in arguments, anonymous classes, and explicit `super(...)` or
  `this(...)` constructor invocations are unsupported.
- One-level reads/assignments: `name`, `this.name`, `local.name`, and
  `ClassName.staticField`. Object access is for instance fields and class access
  is for static fields. Longer access chains are unsupported.
- Uniquely named void methods, optionally `public`, `private`, or `static`, with
  supported value parameters. Calls may be unqualified, `this.method(...)`,
  `local.method(...)`, or `ClassName.staticMethod(...)`. Arguments are literals
  or supported reads. Reinvoking `main`, overloads, returned values, method calls
  inside expressions, native/abstract methods, receiver parameters, and varargs
  are unsupported. An explicit `return;` may end a method or constructor.
- `System.out.println()` or `System.out.println(simpleValue)`. Literals, fields,
  and local supported values can be printed. Printing object identities or
  calling arbitrary library methods is unsupported.
- Straight-line bodies only. Loops, conditionals, switch, exceptions, nested
  blocks, lambdas, and statements after `return` are blocked.

The simulator is deliberately narrower than the source overview. A declaration
may be summarized live while its program remains outside the execution subset.

## Runtime model and correctness boundary

The adapter first parses the whole program with `java-parser`, then lowers named
CST declarations/statements and their tokenized expressions into a typed limited
program model. No regular expression stands in for a Java parser. All method
bodies, including unused ones, must fit the subset before recording starts.

Logical class preparation gives static fields defaults, then applies literal
initializers in declaration order. Allocation creates an object with default
instance fields, enters its constructor frame, applies literal instance
initializers, executes the body, returns, and assigns the resulting reference.
Arguments are read before entering their invocation. Parameters have their own
bindings; copying a reference preserves the same object identity.

Defaults are `0` for int, `false` for boolean, and `null` for supported reference
types. Strings are displayed inline, without modeling their object identity or
interning. Unreachable objects remain visible; no garbage-collection timing is
inferred. Frames are a conceptual main-thread invocation/local view, not a claim
about optimized physical JVM stacks. The class panel is logical class state.

The relevant Java semantics are described in the specification's
[default values](https://docs.oracle.com/javase/specs/jls/se25/html/jls-4.html#jls-4.12.5),
[class/instance initialization](https://docs.oracle.com/javase/specs/jls/se25/html/jls-12.html),
and [expression evaluation](https://docs.oracle.com/javase/specs/jls/se25/html/jls-15.html)
chapters. This implementation is not `javac`: it does not establish that every
accepted source is a valid Java program. It checks supported declarations,
duplicate names, binding/value compatibility, arity, receiver scope, and null
access, without full Java name/type/access/definite-assignment analysis.

## Events, snapshots, and failure

`features/execution/domain/` defines the adapter interface, typed values/events,
program model, and pure immutable memory reducer. Infrastructure modules split
CST validation, statement/expression lowering, binding access, value policy, and
event recording. React hooks coordinate runs and playback only. CST helpers in
`lib/java/` are shared with the separate live-source analyzer.

Each event creates a new snapshot. Object/frame IDs are stable within a run and
repeat deterministically for the same source. Old snapshots are never modified
when assigning fields/locals, pushing/popping frames, or writing output. A future
execution adapter can supply the same frontend recording contract.

Results distinguish:

- **Complete recording:** browse its states; completion of the recording does
  not mean the selected step is the last one.
- **Blocked:** parsing or subset validation failed before any runtime event.
  No demo fixtures are presented as an execution result.
- **Incomplete:** a semantic check, null access, unsupported runtime operation,
  or resource limit stopped recording. Only the valid prefix is available, with
  a visible diagnostic. No error is silently skipped or reported as success.

Simulation diagnostics include source locations where available and never expose
internal exception stacks. They remain separate from live-source diagnostics and
selected-step output. Late asynchronous run results are ignored after reset,
unmount, or a newer run request.

## Bounds and verification

Limits are 50,000 source UTF-16 code units, 600 recorded states including Step 0,
64 objects, 16 simultaneous frames, and 20,000 output code units including line
breaks. Recursive calls may be recorded within these bounds and stop with a
limit diagnostic. Parsing and recording run synchronously after a lazy browser
import; this is for small teaching examples, not large projects.

Tests cover deterministic starter results, defaults/initializers, constructors,
static/instance methods, field reads and assignments, aliases, null, reference
reassignment, argument scope, output, int bounds, unsupported syntax, invalid
input, runtime failure, and each resource bound. Application tests cover timeline
boundaries, playback/speed, reset, stale source, superseded runs, and load failure.
Component and production browser tests cover the user workflow, including
source/static-state separation and desktop/mobile layouts.

Phase 4 adds reference edges, current-line and affected-item highlighting,
restrained transitions, and recorded-state selection/inspection. The simulator's
subset and runtime semantics are unchanged. See [VISUALIZATION.md](VISUALIZATION.md)
for the presentation contract and reference-map boundaries.
