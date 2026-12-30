import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { Button, Text } from "react-native-paper";
import { AppScaffold } from "../../../components/AppScaffold";
import { QuestionCard } from "../../../components/QuestionCards";
import { useAppTheme } from "../../../constants/theme";
import { useSupabaseAuth } from "../../../context/SupabaseAuth";
import { getLesson, levelRowId } from "../../../data/curriculum";
import { getGrammarFocus } from "../../../data/grammar";
import { buildLessonQuestions } from "../../../data/vocab/lessons";
import { logActivity } from "../../../Supabase/services/activityHistory";
import { logLessonHistory } from "../../../Supabase/services/lessonHistory";

/** A lesson: vocab questions on random words from one topic at one CEFR grade,
 *  mixed with grammar questions on one conjugation. Different each time. */
export default function TopicPracticeScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const { user } = useSupabaseAuth();
  const { levelId } = useLocalSearchParams<{ levelId: string }>();

  const lesson = getLesson(levelId);
  const [questions] = useState(() => (lesson ? buildLessonQuestions(lesson.grade, lesson.topic) : []));
  const [answers, setAnswers] = useState<(boolean | null)[]>(() => questions.map(() => null));

  // Attributes the time between consecutive answers to the question just
  // answered, by category — an approximation, since questions can be answered
  // in any order and idle time after the last answer isn't counted.
  const lastEventTimeRef = useRef(Date.now());
  const timeMsRef = useRef({ grammar: 0, vocab: 0 });

  function handleAnswered(index: number, correct: boolean) {
    const now = Date.now();
    timeMsRef.current[questions[index].category ?? "vocab"] += now - lastEventTimeRef.current;
    lastEventTimeRef.current = now;

    setAnswers((prev) => {
      const next = [...prev];
      next[index] = correct;
      return next;
    });
  }

  // Saves the attempt. A finished lesson is saved at once; an unfinished one
  // when the learner leaves it, however they leave (back arrow, back gesture,
  // footer or menu). If they come back and finish, that is saved too.
  const savedRef = useRef<"nothing" | "partial" | "complete">("nothing");
  const saveRef = useRef(() => {});
  saveRef.current = () => {
    // Just looking (e.g. on the way to the flashcards) isn't an attempt.
    if (!user || !lesson || !answers.some((a) => a !== null)) return;
    const complete = answers.every((a) => a !== null);
    if (savedRef.current === "complete" || (savedRef.current === "partial" && !complete)) return;
    savedRef.current = complete ? "complete" : "partial";

    const accuracyOf = (category?: "grammar" | "vocab") => {
      const results = answers.filter((_, i) => !category || questions[i].category === category);
      return Math.round((results.filter((a) => a === true).length / results.length) * 100);
    };
    const score = accuracyOf();
    const has = (category: "grammar" | "vocab") => questions.some((q) => q.category === category);
    void logActivity(user.id, "lesson", lesson.lessonId, score);
    void logLessonHistory(user.id, levelRowId(lesson.level_name), {
      grammarTimeSec: Math.round(timeMsRef.current.grammar / 1000),
      vocabTimeSec: Math.round(timeMsRef.current.vocab / 1000),
      grammarAccuracy: has("grammar") ? accuracyOf("grammar") : null,
      vocabAccuracy: has("vocab") ? accuracyOf("vocab") : 0,
      totalAccuracy: score,
    });
  };

  useEffect(() => {
    if (answers.every((a) => a !== null)) saveRef.current();
  }, [answers]);

  // Opening the flashcards is a detour, not leaving the lesson.
  const studyingRef = useRef(false);
  useFocusEffect(
    useCallback(() => {
      studyingRef.current = false;
      return () => {
        if (!studyingRef.current) saveRef.current();
      };
    }, [])
  );
  useEffect(() => () => saveRef.current(), []);

  if (!lesson) {
    return (
      <AppScaffold title="Lesson" back>
        <Text variant="bodyMedium" style={[styles.errorText, { color: theme.colors.error }]}>
          Lesson not found.
        </Text>
      </AppScaffold>
    );
  }

  return (
    <AppScaffold title={lesson.topics} back>
      <ScrollView contentContainerStyle={styles.container}>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
          Level {lesson.level_name} · {questions.length} questions
        </Text>
        <Text variant="labelLarge" style={{ color: theme.colors.primary, marginTop: 4 }}>
          Grammar: {getGrammarFocus(lesson.grade, lesson.topic)}
        </Text>
        <Button
          mode="text"
          icon="cards-outline"
          compact
          onPress={() => {
            studyingRef.current = true;
            router.push(`/levels/${lesson.level_name}/decks/${lesson.topic}` as any);
          }}
          style={styles.studyBtn}
        >
          Study the flashcards
        </Button>

        {questions.map((q, i) => (
          <QuestionCard key={i} question={q} onAnswered={(correct) => handleAnswered(i, correct)} />
        ))}
      </ScrollView>
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 48 },
  studyBtn: { alignSelf: "flex-start", marginTop: 4, marginBottom: 16 },
  errorText: { textAlign: "center", marginTop: 40 },
});
