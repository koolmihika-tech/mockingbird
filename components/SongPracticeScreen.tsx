import { useFocusEffect } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ScrollView, StyleSheet } from "react-native";
import { ActivityIndicator, Button, Text } from "react-native-paper";
import { AppScaffold } from "./AppScaffold";
import { QuestionCard } from "./QuestionCards";
import { useAppTheme } from "../constants/theme";
import { useSupabaseAuth } from "../context/SupabaseAuth";
import { SONGS } from "../data/songs";
import vocab from "../data/vocabulary.json";
import { generateQuestions, Question } from "../Supabase/services/questions";
import { logSongHistory } from "../Supabase/services/songHistory";

type Mode = "reading" | "writing";

/** Dedicated single-mode practice screen for a song — same generateQuestions
 *  + QuestionCard framework used by the song tiles on the Lessons tab (see
 *  app/lessons/[id].tsx), just fixed to one mode instead of toggling. */
export function SongPracticeScreen({ songId, mode, title }: { songId: string; mode: Mode; title: string }) {
  const theme = useAppTheme();
  const { user } = useSupabaseAuth();
  const song = SONGS.find((s) => s.id === songId);

  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // All song questions are vocab-word based (no grammar/vocab split like
  // lesson-topic questions), so each set logs as one attempt.
  const [answers, setAnswers] = useState<boolean[]>([]);
  const lastEventTimeRef = useRef(Date.now());
  const vocabTimeMsRef = useRef(0);

  const words = song ? Object.keys((vocab as Record<string, Record<string, string>>)[song.name] ?? {}) : [];

  function handleAnswered(index: number, correct: boolean) {
    const now = Date.now();
    vocabTimeMsRef.current += now - lastEventTimeRef.current;
    lastEventTimeRef.current = now;
    setAnswers((prev) => {
      const next = [...prev];
      next[index] = correct;
      return next;
    });
  }

  async function handleGenerate() {
    if (!song) return;
    saveRef.current();
    setQuestions(null);
    setAnswers([]);
    setError(null);
    setLoading(true);
    try {
      const result = await generateQuestions(song.name, words, mode);
      setQuestions(result);
      vocabTimeMsRef.current = 0;
      lastEventTimeRef.current = Date.now();
      savedRef.current = "nothing";
    } catch (e: any) {
      setError(e.message ?? "Could not generate questions.");
    } finally {
      setLoading(false);
    }
  }

  // Saves the attempt. A finished set is saved at once; an unfinished one when
  // the learner leaves it or asks for new questions. If they leave, come back
  // and finish, that is saved too.
  const savedRef = useRef<"nothing" | "partial" | "complete">("nothing");
  const saveRef = useRef(() => {});
  saveRef.current = () => {
    if (!user || !song || !questions?.length || !answers.some((a) => a !== undefined)) return;
    // answers is sparse: questions can be answered in any order.
    const complete = questions.every((_, i) => answers[i] !== undefined);
    if (savedRef.current === "complete" || (savedRef.current === "partial" && !complete)) return;
    savedRef.current = complete ? "complete" : "partial";

    const correctCount = answers.filter((a) => a === true).length;
    void logSongHistory(user.id, song.historyId, {
      mode,
      timeSec: Math.round(vocabTimeMsRef.current / 1000),
      accuracy: Math.round((correctCount / questions.length) * 100),
    });
  };

  useEffect(() => {
    if (questions?.every((_, i) => answers[i] !== undefined)) saveRef.current();
  }, [answers, questions]);

  // Covers every way of leaving: back arrow, back gesture, footer and menu.
  useFocusEffect(useCallback(() => () => saveRef.current(), []));
  useEffect(() => () => saveRef.current(), []);

  useEffect(() => {
    if (song && words.length > 0) handleGenerate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [song?.id]);

  if (!song) {
    return (
      <AppScaffold title={title} back>
        <Text variant="titleMedium" style={{ color: theme.colors.onSurface, padding: 24 }}>
          Song not found.
        </Text>
      </AppScaffold>
    );
  }

  return (
    <AppScaffold title={`${song.displayName ?? song.name} — ${title}`} back>
      <ScrollView contentContainerStyle={styles.container}>
        <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant, marginBottom: 20 }}>
          {song.displayName ? song.name : song.artist}
        </Text>

        {words.length === 0 ? (
          <Text variant="bodyMedium" style={{ color: theme.colors.error, textAlign: "center", marginTop: 20 }}>
            No vocabulary available for this song yet.
          </Text>
        ) : loading ? (
          <ActivityIndicator color={theme.colors.primary} style={styles.spinner} />
        ) : error ? (
          <>
            <Text variant="bodyMedium" style={{ color: theme.colors.error, textAlign: "center", marginTop: 20 }}>
              {error}
            </Text>
            <Button mode="contained-tonal" onPress={handleGenerate} style={styles.actionBtn}>
              Try again
            </Button>
          </>
        ) : questions ? (
          <>
            {questions.map((q, i) => (
              <QuestionCard key={i} question={q} onAnswered={(correct) => handleAnswered(i, correct)} />
            ))}
            <Button mode="outlined" onPress={handleGenerate} style={styles.actionBtn}>
              New questions
            </Button>
          </>
        ) : null}
      </ScrollView>
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, paddingBottom: 48 },
  spinner: { marginTop: 20 },
  actionBtn: { alignSelf: "center", marginTop: 12 },
});
