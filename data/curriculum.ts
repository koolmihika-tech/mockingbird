import type { LevelTopic } from "../Supabase/services/levels";

// The lesson path: which vocab topics each level teaches. Every CEFR grade
// covers all 25 topics of the vocab bank, split evenly across its levels.
// The words themselves are in data/vocab/lessonWords.json, and each lesson's
// grammar in data/grammar. C2 has too few words
// for levels of its own, so they are taught in the C1 levels.

export type Grade = "A1" | "A2" | "B1" | "B2" | "C1";

/** Vocab topics and their titles, in the vocab bank's order. A topic's
 *  position is part of its lesson ids, so only ever add to the end. */
export const TOPIC_TITLES = {
  greetings: "Greetings & courtesy",
  core: "Core words",
  numbers: "Numbers & quantities",
  time: "Time & dates",
  people: "People & nationalities",
  family: "Family & relationships",
  body: "Body & health",
  food: "Food & drink",
  home: "Home",
  clothing: "Clothing",
  city: "City & directions",
  travel: "Travel & transport",
  work: "Work & jobs",
  school: "School & learning",
  shopping: "Shopping & money",
  nature: "Nature & weather",
  animals: "Animals",
  leisure: "Leisure & sports",
  media: "Arts & media",
  communication: "Communication & technology",
  feelings: "Feelings & personality",
  description: "Colors & descriptions",
  actions: "Everyday actions",
  ideas: "Ideas & situations",
  society: "Society & government",
} as const;

export type TopicKey = keyof typeof TOPIC_TITLES;

interface CurriculumLevel {
  levelName: string; // matches levels.level_name in Supabase
  grade: Grade;
  focusArea: string; // the level's title; must be unique (mastery groups by it)
  topics: TopicKey[];
}

const EVERYDAY: TopicKey[] = ["actions", "time", "numbers", "family", "home", "food", "clothing", "body"];
const OUT_AND_ABOUT: TopicKey[] = ["city", "travel", "shopping", "work", "school", "leisure", "nature", "animals"];
const PEOPLE_AND_IDEAS: TopicKey[] = [
  "greetings", "core", "people", "feelings", "description", "communication", "media", "ideas", "society",
];

export const CURRICULUM: CurriculumLevel[] = [
  { levelName: "1", grade: "A1", focusArea: "Survival Spanish", topics: ["greetings", "core", "numbers", "food", "shopping", "city", "travel"] },
  { levelName: "2", grade: "A1", focusArea: "Personal Information", topics: ["people", "time", "work", "body", "leisure", "communication"] },
  { levelName: "3", grade: "A1", focusArea: "Everyday Objects", topics: ["description", "home", "clothing", "school", "animals", "nature"] },
  { levelName: "4", grade: "A1", focusArea: "Family and Relationships", topics: ["family", "feelings", "actions", "media", "ideas", "society"] },

  { levelName: "5", grade: "A2", focusArea: "Daily Life", topics: EVERYDAY },
  { levelName: "6", grade: "A2", focusArea: "Out and About", topics: OUT_AND_ABOUT },
  { levelName: "7", grade: "A2", focusArea: "People and Opinions", topics: PEOPLE_AND_IDEAS },

  { levelName: "8", grade: "B1", focusArea: "Home and Health", topics: EVERYDAY },
  { levelName: "9", grade: "B1", focusArea: "Work and the World", topics: OUT_AND_ABOUT },
  { levelName: "10", grade: "B1", focusArea: "Culture and Society", topics: PEOPLE_AND_IDEAS },

  { levelName: "11", grade: "B2", focusArea: "Modern Living", topics: EVERYDAY },
  { levelName: "12", grade: "B2", focusArea: "Careers and Environment", topics: OUT_AND_ABOUT },
  { levelName: "13", grade: "B2", focusArea: "Ideas and Debate", topics: PEOPLE_AND_IDEAS },

  { levelName: "14", grade: "C1", focusArea: "Everyday Nuance", topics: EVERYDAY },
  { levelName: "15", grade: "C1", focusArea: "The Wider World", topics: OUT_AND_ABOUT },
  { levelName: "16", grade: "C1", focusArea: "Abstract Thought", topics: PEOPLE_AND_IDEAS },
];

/** The "Mockingbird".levels row for a level, which lesson_history.lesson_id
 *  references. The ids are those inserted by
 *  Supabase/migrations/20261229_levels_curriculum.sql. */
export function levelRowId(levelName: string): string {
  return "5e550001-0000-4000-8000-" + levelName.padStart(12, "0");
}

/** An id for each vocab lesson, used to route to it (it is not a database
 *  row), made of this prefix and the lesson id. */
const VOCAB_LESSON_ID_PREFIX = "5e550000-0000-4000-8000-";

/** One lesson: a vocab topic at one CEFR grade. */
export interface VocabLesson extends LevelTopic {
  lessonId: string; // user_activity_history.activity_id, e.g. "203" = second grade, third topic
  topic: TopicKey;
  grade: Grade;
}

export const GRADES: Grade[] = ["A1", "A2", "B1", "B2", "C1"];
const TOPIC_KEYS = Object.keys(TOPIC_TITLES) as TopicKey[];

export const VOCAB_LESSONS: VocabLesson[] = CURRICULUM.flatMap(({ levelName, grade, focusArea, topics }) =>
  topics.map((topic) => {
    // Set by grade and topic, not level, so moving a topic to another level
    // keeps learners' progress on it.
    const lessonId = String((GRADES.indexOf(grade) + 1) * 100 + TOPIC_KEYS.indexOf(topic) + 1);
    return {
      lessonId,
      topic,
      grade,
      level_id: VOCAB_LESSON_ID_PREFIX + lessonId.padStart(12, "0"),
      level_name: levelName,
      complexity: grade,
      topics: TOPIC_TITLES[topic],
      focus_area: focusArea,
      goal: TOPIC_TITLES[topic],
    };
  })
);

export function getLesson(levelId: string): VocabLesson | undefined {
  return VOCAB_LESSONS.find((l) => l.level_id === levelId);
}

/** The highest level a learner has unlocked: passing every lesson in a level
 *  unlocks the next. `startLevel` is the level saved in their preferences,
 *  which is open (with those below it) from the start. */
/** The CEFR grade a level teaches, e.g. "9" -> "B1". */
export function getGrade(levelName: string | undefined): Grade | undefined {
  return CURRICULUM.find((l) => l.levelName === levelName)?.grade;
}

/** The CEFR grades a learner at `levelName` may hear songs from: their own
 *  grade and every grade below it. Songs are graded on how hard their lyrics
 *  are (data/songs.ts Song.level), so a song stays available once reached and
 *  reaching a new grade adds to the library. Unknown or signed-out falls back
 *  to the first grade. */
export function getUnlockedGrades(levelName: string | undefined): Grade[] {
  const i = GRADES.indexOf(getGrade(levelName) ?? GRADES[0]);
  return GRADES.slice(0, i + 1);
}

export function getCurrentLevelName(startLevel: string | undefined, completedLessonIds: Set<string>): string {
  let i = Math.max(0, CURRICULUM.findIndex((l) => l.levelName === startLevel));
  const isComplete = (levelName: string) =>
    VOCAB_LESSONS.every((l) => l.level_name !== levelName || completedLessonIds.has(l.lessonId));
  while (i < CURRICULUM.length - 1 && isComplete(CURRICULUM[i].levelName)) i++;
  return CURRICULUM[i].levelName;
}
