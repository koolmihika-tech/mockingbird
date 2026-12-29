import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { Surface, Text, TouchableRipple } from "react-native-paper";
import { AppScaffold } from "../components/AppScaffold";
import { LevelCarousel } from "../components/LevelCarousel";
import { useAppTheme, type AppTheme } from "../constants/theme";
import { TOPIC_ICONS } from "../constants/topicIcons";
import { getVocabDecks, type VocabDeck } from "../data/vocab/decks";
import { useLevelProgress } from "../hooks/useLevelProgress";

/** Flashcards, opened from the Practice page: pick a level in the carousel,
 *  then one of its decks — one per vocab topic the level teaches. */
export default function FlashcardsScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { levels, currentLevelName, statusOf, isLevelLocked } = useLevelProgress();
  const [activeIndex, setActiveIndex] = useState(0);

  const levelName = levels[activeIndex].levelName;
  const locked = isLevelLocked(levelName);
  const decks = useMemo(() => getVocabDecks(levelName), [levelName]);

  const renderDeck = ({ topic, title, entries }: VocabDeck) => (
    <Surface key={topic} elevation={0} style={[styles.deck, locked && styles.deckLocked]}>
      <TouchableRipple
        disabled={locked}
        onPress={() => router.push(`/levels/${levelName}/decks/${topic}` as any)}
        style={styles.deckRipple}
        accessibilityRole="button"
        accessibilityLabel={`${title}, ${entries.length} cards${locked ? ", locked" : ""}`}
      >
        <View style={styles.deckInner}>
          <MaterialCommunityIcons name={TOPIC_ICONS[topic]} size={26} color={theme.colors.primary} />
          <View style={styles.deckText}>
            <Text variant="titleSmall" style={{ color: theme.colors.onSurface }}>
              {title}
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
              {entries.length} cards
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
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <LevelCarousel
          levels={levels}
          statusOf={statusOf}
          isLevelLocked={isLevelLocked}
          initialLevelName={currentLevelName}
          onActiveChange={setActiveIndex}
        />
        <Text variant="titleMedium" style={styles.sectionLabel}>
          Level {levelName} Decks
        </Text>
        {locked && (
          <Text variant="bodyMedium" style={styles.lockedText}>
            Pass every lesson in Level {levels[activeIndex - 1].levelName} to unlock these decks.
          </Text>
        )}
        {decks.map(renderDeck)}
      </ScrollView>
    </AppScaffold>
  );
}

const makeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    page: { paddingTop: 20, paddingBottom: 48 },
    sectionLabel: { color: theme.colors.onBackground, marginHorizontal: 20, marginTop: 26, marginBottom: 12 },
    lockedText: { color: theme.colors.onSurfaceVariant, marginHorizontal: 20, marginBottom: 12 },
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
