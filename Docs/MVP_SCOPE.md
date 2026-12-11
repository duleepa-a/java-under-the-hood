# MVP Scope and Supported Java Subset

## Purpose

Define a small language subset for the first educational simulator. This prevents the product from implying that it can interpret arbitrary Java.

## In scope for the first simulator

The exact subset may be narrowed further during implementation, but should aim to support:

- One public or package-private class in a source file.
- Instance fields with primitive or simple literal initializers.
- Static fields with primitive or simple literal initializers.
- A `main` method.
- Local variable declarations for supported primitive types and object references.
- `new ClassName(...)` for supported constructors.
- Simple constructors that assign parameters to instance fields.
- Direct instance-field assignments.
- Direct static-field assignments.
- Simple method calls with supported arguments.
- Basic `System.out.println(...)` for supported values.
- `null` assignment and reference reassignment, if implemented safely.

## Implemented Phase 3 subset

The current simulator deliberately narrows the goals above. It supports one
ordinary class, int/boolean/String/same-class reference values, literal field
initializers, initialized locals, direct assignments, a single constructor,
uniquely named void methods, and basic println. Arrays (except opaque main args),
arithmetic/concatenation, non-void calls, overloads, inheritance, and control flow
are blocked. Strings are shown inline without modeling String object identity.

See [SIMULATION.md](SIMULATION.md) for exact grammar restrictions, defaults,
source/runtime boundaries, diagnostic behavior, and recording limits. The live
source overview accepts broader declarations than the simulator.

The Phase 5 chooser includes supported teaching examples plus explicitly labelled
unsupported arrays and an incomplete null-access run. Loading those examples
does not expand the language boundary. See [QUALITY.md](QUALITY.md).

## Out of scope initially

- Full Java language compatibility.
- Generics, lambdas, streams, annotations, reflection, and complex imports.
- Complex control flow (`switch`, nested loops, exceptions) unless explicitly added and tested.
- Concurrency and thread scheduling.
- Native methods and JNI.
- Exact garbage collector behavior.
- Exact physical memory addresses or object sizes.
- Accurate HotSpot-specific object layout.
- Arbitrary third-party libraries.
- Arbitrary code execution on the application server.

## Unsupported code behavior

When code includes unsupported syntax:
- Do not silently skip it and show a misleading memory result.
- Show a clear diagnostic identifying the unsupported construct or source line where possible.
- Mark the run as partial or blocked.
- Explain which constructs are currently supported.
- Keep source analysis useful where possible even if execution is unsupported.

## Simulation disclaimer

Use wording such as:

> Educational simulation: this view models selected Java runtime concepts. It is not a dump of physical JVM memory and does not yet execute every Java language feature.

Do not use wording such as:
- "This is exactly where the JVM stores this value."
- "The method area is this physical memory block."
- "This is the actual heap address."
- "All JVMs implement memory this way."

## Source overview versus execution state

Keep these separate:

- **Live source overview:** declarations detected from the text currently in the editor. This updates while typing.
- **Execution state:** values and objects resulting from the most recent Run. This changes only when a run is started or stepped.

If source changes after a run, show that the displayed execution snapshot belongs to an earlier source version. Offer a clear Run action to refresh it.
