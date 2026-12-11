# Phase 2 source analysis

## Parser strategy

The browser adapter uses `java-parser` 3.0.1, a Java grammar implemented with
Chevrotain that produces a concrete syntax tree (CST). We traverse named grammar
nodes, not regular expressions, to identify declarations. Comments, strings,
method locals, and nested classes therefore do not become top-level fields.
See the [parser package documentation](https://www.npmjs.com/package/java-parser).

The domain defines a parser-independent asynchronous `SourceAnalyzer` interface.
Results contain typed classes, fields, callables, initializer classifications,
diagnostics, and source locations. Parser tokens and CST nodes stay inside
`features/source-analysis/infrastructure/`. No execution events, runtime values,
memory snapshots, or compiler validation are produced.

`useSourceAnalysis` lazily imports the adapter after 350 ms without further edits.
It cancels queued work and ignores late responses from superseded requests.
Previous declarations disappear immediately when source changes, so they cannot
be mistaken for analysis of the current revision. Empty input, loading, parse
failure, adapter-load failure, and partial results have explicit UI states.

## Extracted information

- Ordinary top-level class names, with declaration locations.
- Direct field declarations, types, and static versus instance scope, including
  comma-separated declarators and array suffixes on field names.
- Explicit constructors and method signatures, including return types, parameter
  source, overloads, and static methods. Implicit/default constructors are not
  invented. Signatures preserve source formatting.
- Source initializers classified as absent, literal, or unsupported expression.
  Supported literal categories are numbers (optionally prefixed with unary `+`
  or `-`), strings, characters, booleans, and `null`.

Literal recognition preserves Java source text. It does not convert Java numeric
representations to JavaScript numbers, decode strings, check assignment type
compatibility, apply default values, resolve constants, or infer String object
identity. Thus `university = "UCSC"` remains the declared initializer even when a
method later assigns `"MIT"`.

Expressions such as `1 + 2`, method calls, `new` expressions, parenthesized
expressions, and array initializers are displayed as source with a warning. They
are never evaluated. A field declared without an initializer is labelled
"No explicit initializer", rather than assigned an inferred runtime value.

## Deliberate limits

- Only direct members of ordinary top-level classes are summarized. Nested/local
  classes are omitted with warnings. Interfaces, enums, and records are omitted
  with warnings. Multiple top-level classes are summarized independently with a
  warning about the future simulator's single-class scope.
- Imports, packages, annotations, generics, inheritance, array fields, initializer
  blocks, and variable-arity parameters receive limitation warnings. Their
  presence does not remove otherwise useful top-level declarations.
- Method bodies are parsed for syntax but never analyzed for behavior. Common
  loops, conditionals, lambdas, switch constructs, exception handling, and
  synchronized blocks receive additional warnings. This warning list is not a
  complete Java execution-support checker. The separate Phase 3 simulator
  validates its own narrower subset; see [SIMULATION.md](SIMULATION.md).
- This is not `javac`: unresolved names, duplicate declarations, return paths,
  illegal modifier combinations, and type incompatibilities are not validated.
  Newer syntax unsupported by the parser may be reported as a parse failure.
- A syntax error clears all declarations rather than showing a misleading partial
  recovery tree. The first error's coordinates are extracted from the parser's
  error string; EOF errors use the end of input. The parser's internal message
  and rule stack never reach the UI. This small location-format adapter is the
  only use of a regular expression, and it does not parse Java.
- Analysis is bounded to 50,000 UTF-16 code units. The parser runs synchronously
  on the browser thread after its lazy load; it is suitable for small teaching
  examples, not IDE-scale projects. A worker adapter can replace it if needed.

## UI boundary

Class Data shows **Live source** separately from recorded runtime state. Before
Run, Heap and Stack are explicitly labelled fixed examples independent of current
source; their sample visibility toggle does not hide live declarations. Phase 3
adds a separate recorded-state section after Run. Source diagnostics appear below
the editor separately from simulation diagnostics and selected-step output.
No backend, Java process, or JVM instrumentation is involved.

The editor offers a persistent **Use plain-text editor** toggle that preserves
source and live analysis when switching modes. This is recommended for touch
editing because [Monaco does not support mobile browsers](https://github.com/microsoft/monaco-editor).
The Monaco mode retains Java highlighting and uses its established textarea
input path rather than the experimental native EditContext. Browser tests cover
Monaco editing on desktop and plain-text editing on mobile.

## Dependencies and verification

`java-parser` pins old Lodash dependencies; compatible `lodash` and `lodash-es`
overrides select patched 4.18.x releases. Keep the lockfile and tests together;
revisit these overrides when upstream updates the pins.

Domain tests cover declarations, modifier changes, signatures, scope isolation,
literals, unsupported expressions/constructs, source locations, parse errors,
empty input, and size bounds. Hook tests cover debounce, cancellation, stale
results, and load failure. Component and real-browser tests cover live updates,
diagnostics, source/runtime separation, and continued sample exploration.
