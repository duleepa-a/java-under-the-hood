# Java-under-hood — Conceptual Memory Model

## Purpose and accuracy

This document defines what the visualization means. It is an educational logical model, not a physical memory inspector.

The Java Virtual Machine Specification defines runtime data areas, but JVM implementations decide many physical representation details. Avoid presenting a simplified diagram as a universal physical layout.

## Heap

The heap is the runtime area from which memory for class instances and arrays is allocated. In the visualization:
- Each simulated object has a stable educational ID.
- Instance fields are displayed inside the corresponding object card.
- Object references connect variables/fields to object IDs.
- Arrays may be represented as heap objects with indexed elements.

Do not show local reference variables as if they were the objects themselves.

## JVM stacks and frames

Each thread has its own JVM stack. A method invocation creates a frame for that invocation. In the visualization:
- Show a separate stack view per thread (initial MVP: one `main` thread).
- A frame contains the invocation's local-variable view and operand/local conceptual details only to the extent supported by the simulator.
- Method entry pushes a frame.
- Method return removes that frame.
- Object-reference locals point to heap object IDs.
- Primitive locals display their values.

Do not imply that all local variables are always physically stored in a simple contiguous stack layout in optimized execution.

## Class-level runtime information and static fields

The JVM has a logical method area containing per-class structures such as runtime constant pools, field and method data, and method code. Actual implementation differs.

Static fields are associated with their declaring class and are shared class-level state. For teaching purposes, Java-under-hood displays them in a **Class Data / Static State** panel.

Important distinction:
- The panel is a logical visualization of class-level state.
- It is not a claim that static fields are physically stored inside a method-area memory block in every JVM.
- In HotSpot, class metadata is represented in Metaspace, while static field values are associated with the class mirror. Do not overstate this implementation detail or make it the default JVM rule.

## Methods

Method declarations and method metadata belong to class-level runtime structures. A method invocation creates a stack frame.

Therefore:
- Display method declarations in Class Data.
- Display active method invocations in Stack.
- Do not depict a method definition as a heap object unless discussing a separate Java reflection/method-handle object concept.

## Strings

String literals and the string pool require careful treatment. A `String` is an object, but literal interning and implementation details complicate a beginner diagram. For the first MVP:
- Display string values clearly.
- Do not claim that every string literal causes a fresh heap object.
- Add a dedicated String Pool explanation in a later phase.

## Garbage collection

An object can be eligible for garbage collection when it is no longer reachable from relevant live references. Eligibility does not mean that collection happens immediately.

For a future visualization:
- Distinguish "unreachable / eligible for GC" from "collected".
- Do not claim to know exact GC timing unless observed.
- Keep reachability analysis separate from physical collector behavior.

## Aliasing

Two references may point to the same object. The visualizer must show both references leading to the same object ID.

Example:

```java
Student first = new Student("Alice");
Student second = first;
```

The correct conceptual result is one Student object with two references, not two Student objects.

## Source declarations versus runtime values

The live source overview describes what is declared in the editor. Runtime state describes the result of executing a particular source revision.

Do not conflate a field's source initializer with its current value after execution.

## Implemented recorded visualization

The Heap map draws active stack references, including `this`, to one card per
recorded object identity. Aliases converge on the same card; null creates no
arrow. Static and instance-field references are inspectable in their own rows,
and object details list direct incoming bindings. The map does not compute
reachability, collection eligibility, or garbage-collection timing.

Strings remain inline values in this simulator; String objects and interning are
not modeled. Returned frames disappear from the active stack. Selecting an item
inspects the current snapshot, with an explicit absent-item message when its
identity does not exist at that step. See [VISUALIZATION.md](VISUALIZATION.md).
