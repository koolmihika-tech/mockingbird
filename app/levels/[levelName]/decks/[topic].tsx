import { useLocalSearchParams } from "expo-router";
import { ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { AppScaffold } from "../../../../components/AppScaffold";
import { FlashCardCarousel, LEVEL_DECK_COLOR } from "../../../../components/FlashCards";
import { useAppTheme, type AppTheme } from "../../../../constants/theme";
import { getVocabDecks } from "../../../../data/vocab/decks";

/** Flashcards for one vocab bank topic at one level, opened from the
 *  Flashcards page (app/flashcards.tsx). */
export default function TopicDeckScreen() {
  const { levelName, topic } = useLocalSearchParams<{ levelName: string; topic: string }>();
  const theme = useAppTheme();
  const styles = makeStyles(theme);
  const deck = getVocabDecks(levelName).find((d) => d.topic === topic);

  return (
    <AppScaffold title="Flashcards" back>
      <ScrollView contentContainerStyle={styles.container}>
        {deck ? (
          <>
            <Text variant="headlineSmall" style={styles.title}>
              {deck.title}
            </Text>
            <Text variant="bodyMedium" style={styles.subtitle}>
              Level {levelName}
            </Text>
            <View style={styles.flashcardsSection}>
              <FlashCardCarousel entries={deck.entries} color={LEVEL_DECK_COLOR} />
            </View>
          </>
        ) : (
          <Text variant="bodyMedium" style={styles.errorText}>
            Deck not found.
          </Text>
        )}
      </ScrollView>
    </AppScaffold>
  );
}

const makeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    container: { padding: 24, paddingBottom: 48, alignItems: "center" },
    title: { color: theme.colors.onBackground, fontWeight: "800", textAlign: "center", marginTop: 8, marginBottom: 4 },
    subtitle: { color: theme.colors.onSurfaceVariant, textAlign: "center", marginBottom: 20 },
    flashcardsSection: { width: "100%", marginTop: 12 },
    errorText: { color: theme.colors.error, textAlign: "center", marginTop: 20 },
  });
