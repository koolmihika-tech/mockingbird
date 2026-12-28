import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { ActivityIndicator, Surface, Text, TouchableRipple } from "react-native-paper";
import { AppScaffold } from "../components/AppScaffold";
import { LevelCarousel } from "../components/LevelCarousel";
import { useAppTheme, type AppTheme } from "../constants/theme";
import { getLevelVocab } from "../data/lessonQuestions";
import { getVocabDecks } from "../data/vocab/decks";
import { useLevelProgress } from "../hooks/useLevelProgress";

type Icon = keyof typeof MaterialCommunityIcons.glyphMap;

// Keyed by topic in data/vocab/bank.json.
const TOPIC_ICONS: Record<string, Icon> = {
  greetings: "hand-wave",
  core: "star-outline",
  numbers: "numeric",
  time: "calendar-month-outline",
  people: "account-group-outline",
  family: "heart-outline",
  body: "human",
  food: "food-apple-outline",
  home: "home-outline",
  clothing: "tshirt-crew-outline",
  city: "city-variant-outline",
  travel: "airplane",
  work: "briefcase-outline",
  school: "school-outline",
  shopping: "cart-outline",
  nature: "weather-partly-cloudy",
  animals: "paw",
  leisure: "soccer",
  media: "music",
  communication: "message-text-outline",
  feelings: "emoticon-happy-outline",
  description: "palette-outline",
  actions: "run",
  ideas: "lightbulb-outline",
  society: "bank-outline",
};
const DEFAULT_TOPIC_ICON: Icon = "cards-outline";

/** Flashcards, opened from the Practice page: pick a level in the carousel,
 *  then one of its decks — the words from its lessons, or one vocab bank
 *  topic. */
export default function FlashcardsScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { levels, loading, error, userLevel, statusOf, isLevelLocked } = useLevelProgress();
  const [activeIndex, setActiveIndex] = useState(0);

  const levelName = levels[activeIndex]?.levelName;
  const locked = !!levelName && isLevelLocked(levelName);
  const decks = useMemo(() => (levelName ? getVocabDecks(levelName) : []), [levelName]);
  const lessonWordCount = useMemo(() => (levelName ? getLevelVocab(levelName).length : 0), [levelName]);

  const renderDeck = (key: string, title: string, count: number, icon: Icon, route: string) => (
    <Surface key={key} elevation={0} style={[styles.deck, locked && styles.deckLocked]}>
      <TouchableRipple
        disabled={locked}
        onPress={() => router.push(route as any)}
        style={styles.deckRipple}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${count} cards${locked ? ", locked" : ""}`}
      >
        <View style={styles.deckInner}>
          <MaterialCommunityIcons name={icon} size={26} color={theme.colors.primary} />
          <View style={styles.deckText}>
            <Text variant="titleSmall" style={{ color: theme.colors.onSurface }}>
              {title}
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {count} {count === 1 ? "card" : "cards"}
            </Text>
          </View>
          <MaterialCommunityIcons
            name={locked ? "lock" : "chevron-right"}
            size={24}
            color={theme.colors.onSurfaceVariant}
          />
        </View>
      </TouchableRipple>
    </Surface>
  );

  return (
    <AppScaffold title="Flashcards" back>
      {loading ? (
        <ActivityIndicator color={theme.colors.primary} style={styles.spinner} />
      ) : error || !levelName ? (
        <Text variant="bodyMedium" style={styles.errorText}>
          {error ?? "No levels available yet."}
        </Text>
      ) : (
        <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
          <LevelCarousel
            levels={levels}
            statusOf={statusOf}
            isLevelLocked={isLevelLocked}
            initialLevelName={userLevel?.level_name}
            onActiveChange={setActiveIndex}
          />
          <Text variant="titleMedium" style={styles.sectionLabel}>
            Level {levelName} Decks
          </Text>
          {lessonWordCount > 0 &&
            renderDeck("lessons", "Lesson words", lessonWordCount, "book-open-variant", `/levels/${levelName}/flashcards`)}
          {decks.map((deck) =>
            renderDeck(
              deck.topic,
              deck.title,
              deck.entries.length,
              TOPIC_ICONS[deck.topic] ?? DEFAULT_TOPIC_ICON,
              `/levels/${levelName}/decks/${deck.topic}`
            )
          )}
        </ScrollView>
      )}
    </AppScaffold>
  );
}

const makeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    spinner: { marginTop: 40 },
    errorText: { color: theme.colors.error, textAlign: "center", marginTop: 40 },
    page: { paddingTop: 20, paddingBottom: 48 },
    sectionLabel: { color: theme.colors.onBackground, marginHorizontal: 20, marginTop: 26, marginBottom: 12 },
    deck: {
      marginHorizontal: 16,
      marginBottom: 12,
      borderRadius: 20,
      backgroundColor: theme.colors.surface,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
    },
    deckLocked: { opacity: 0.65 },
    deckRipple: { borderRadius: 20 },
    deckInner: { flexDirection: "row", alignItems: "center", padding: 16, gap: 14 },
    deckText: { flex: 1 },
  });
