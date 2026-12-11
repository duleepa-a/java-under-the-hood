export const STARTER_SOURCE = `class Student {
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
`;
