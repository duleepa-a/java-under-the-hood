import { STARTER_SOURCE } from "@/lib/constants/starter-source";

export type ExampleProgram = {
  id: string;
  title: string;
  fileName: string;
  availability: "Supported" | "Unsupported" | "Stops early";
  description: string;
  lookFor: string;
  source: string;
};

export const EXAMPLE_PROGRAMS: readonly ExampleProgram[] = [
  {
    id: "student",
    title: "Objects & static fields",
    fileName: "Student.java",
    availability: "Supported",
    description:
      "Two students keep independent names and share one university.",
    lookFor:
      "Step through constructor frames, then inspect the shared static update in Class Data.",
    source: STARTER_SOURCE,
  },
  {
    id: "static",
    title: "Shared static state",
    fileName: "Campus.java",
    availability: "Supported",
    description: "One class-level value is shared by two object references.",
    lookFor:
      "Each instance method reads the same class-level value. There is only one name field in Class Data.",
    source: `class Campus {
    static String name = "UCSC";

    void printName() {
        System.out.println(Campus.name);
    }

    public static void main(String[] args) {
        Campus first = new Campus();
        Campus second = new Campus();
        first.printName();
        Campus.name = "MIT";
        second.printName();
    }
}`,
  },
  {
    id: "constructor",
    title: "Constructor parameters",
    fileName: "Book.java",
    availability: "Supported",
    description:
      "A constructor copies its parameter into a new object's field.",
    lookFor:
      "The field starts as null. In Stack, compare this and title before the assignment.",
    source: `class Book {
    String title;

    Book(String title) {
        this.title = title;
    }

    public static void main(String[] args) {
        Book book = new Book("Java basics");
        System.out.println(book.title);
    }
}`,
  },
  {
    id: "method",
    title: "Method calls & frames",
    fileName: "Lamp.java",
    availability: "Supported",
    description:
      "An instance method updates a boolean field through its receiver.",
    lookFor:
      "The turnOn frame appears above main, then disappears on return. The object stays in Heap.",
    source: `class Lamp {
    boolean on;

    void turnOn() {
        this.on = true;
    }

    public static void main(String[] args) {
        Lamp desk = new Lamp();
        desk.turnOn();
        System.out.println(desk.on);
    }
}`,
  },
  {
    id: "alias",
    title: "Aliasing & null",
    fileName: "Note.java",
    availability: "Supported",
    description:
      "Two local references point to one object; clearing one leaves the other intact.",
    lookFor:
      "Arrows converge on one Note card. Assigning null removes one arrow without deleting the object.",
    source: `class Note {
    String text = "Original";

    public static void main(String[] args) {
        Note first = new Note();
        Note second = first;
        second.text = "Shared";
        first = null;
        System.out.println(second.text);
    }
}`,
  },
  {
    id: "arrays",
    title: "Arrays: current limitation",
    fileName: "ArrayExample.java",
    availability: "Unsupported",
    description:
      "Arrays are not modeled yet. Run this example to see an explicit limitation diagnostic.",
    lookFor:
      "The run is blocked before any runtime state is created. Array elements are never silently skipped.",
    source: `class ArrayExample {
    public static void main(String[] args) {
        int[] scores = new int[3];
    }
}`,
  },
  {
    id: "null-access",
    title: "Null access: incomplete run",
    fileName: "NullAccess.java",
    availability: "Stops early",
    description:
      "Reading a field through null stops the recording with a runtime diagnostic.",
    lookFor:
      "Only the valid prefix can be stepped through. A stopped recording is not a successful run.",
    source: `class NullAccess {
    String name;

    public static void main(String[] args) {
        NullAccess missing = null;
        System.out.println(missing.name);
    }
}`,
  },
];
