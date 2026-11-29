import { neon } from "@neondatabase/serverless";
import "dotenv/config";
import { drizzle } from "drizzle-orm/neon-http";
import { eq } from "drizzle-orm";

import * as schema from "@/db/schema";

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql, { schema });

const curriculum = [
  {
    title: "Unit 1: Python Foundations",
    description: "Start coding, understand Python syntax, and display output.",
    lessons: [
      {
        title: "Your First Python Program",
        challenges: [
          {
            question: "Which function displays text on the screen in Python?",
            options: [["print()", true], ["show()", false], ["displayText()", false]],
          },
          {
            question: "What will print('Hello, world!') display?",
            options: [["Hello, world!", true], ["print Hello, world!", false], ["Nothing", false]],
          },
        ],
      },
      {
        title: "Using print()",
        challenges: [
          {
            question: "Which line correctly prints the number 25?",
            options: [["print(25)", true], ["print = 25", false], ["output(25)", false]],
          },
          {
            question: "What does print(2 + 3) output?",
            options: [["5", true], ["2 + 3", false], ["23", false]],
          },
        ],
      },
      {
        title: "Syntax and Comments",
        challenges: [
          {
            question: "Which symbol starts a single-line comment in Python?",
            options: [["#", true], ["//", false], ["--", false]],
          },
          {
            question: "Which is valid Python syntax?",
            options: [["print('Hi')", true], ["PRINT('Hi')", false], ["print 'Hi' (modern Python)", false]],
          },
        ],
      },
    ],
  },
  {
    title: "Unit 2: Variables and Data",
    description: "Store information and begin working with Python values.",
    lessons: [
      {
        title: "Variables",
        challenges: [
          {
            question: "Which statement creates a variable named age with value 18?",
            options: [["age = 18", true], ["18 = age", false], ["create age 18", false]],
          },
          {
            question: "What is the value of x after x = 4; x = x + 3?",
            options: [["7", true], ["4", false], ["43", false]],
          },
        ],
      },
      {
        title: "Numbers and Strings",
        challenges: [
          {
            question: "Which value is a string?",
            options: [["'Codimo'", true], ["42", false], ["3.14", false]],
          },
          {
            question: "What data type is 10.5?",
            options: [["float", true], ["int", false], ["str", false]],
          },
        ],
      },
      {
        title: "Predict the Output",
        challenges: [
          {
            question: "What does print('Python' + '3') output?",
            options: [["Python3", true], ["Python 3", false], ["Python + 3", false]],
          },
          {
            question: "What does print(10 // 3) output?",
            options: [["3", true], ["3.33", false], ["1", false]],
          },
        ],
      },
    ],
  },
];

const main = async () => {
  try {
    console.log("Checking for the Codimo Python course...");

    const existingCourse = await db.query.courses.findFirst({
      where: eq(schema.courses.title, "Python"),
    });

    if (existingCourse) {
      console.log("Python course already exists. No changes made.");
      return;
    }

    const [course] = await db
      .insert(schema.courses)
      .values({ title: "Python", imageSrc: "/python.svg" })
      .returning();

    for (let unitIndex = 0; unitIndex < curriculum.length; unitIndex++) {
      const unitData = curriculum[unitIndex];
      const [unit] = await db
        .insert(schema.units)
        .values({
          courseId: course.id,
          title: unitData.title,
          description: unitData.description,
          order: unitIndex + 1,
        })
        .returning();

      for (let lessonIndex = 0; lessonIndex < unitData.lessons.length; lessonIndex++) {
        const lessonData = unitData.lessons[lessonIndex];
        const [lesson] = await db
          .insert(schema.lessons)
          .values({
            unitId: unit.id,
            title: lessonData.title,
            order: lessonIndex + 1,
          })
          .returning();

        for (let challengeIndex = 0; challengeIndex < lessonData.challenges.length; challengeIndex++) {
          const challengeData = lessonData.challenges[challengeIndex];
          const [challenge] = await db
            .insert(schema.challenges)
            .values({
              lessonId: lesson.id,
              type: "SELECT",
              question: challengeData.question,
              order: challengeIndex + 1,
            })
            .returning();

          await db.insert(schema.challengeOptions).values(
            challengeData.options.map((option) => ({
              challengeId: challenge.id,
              text: option[0] as string,
              correct: option[1] as boolean,
              imageSrc: null,
              audioSrc: null,
            })),
          );
        }
      }
    }

    console.log("Codimo Python course seeded successfully.");
  } catch (error) {
    console.error(error);
    throw new Error("Failed to seed Codimo Python course");
  }
};

void main();
