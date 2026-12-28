import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { SegmentedButtons, Surface, Text, TouchableRipple } from "react-native-paper";
import { AppScaffold } from "../../components/AppScaffold";
import { VocabDeckList } from "../../components/VocabDeckList";
import { useAppTheme } from "../../constants/theme";

type Icon = keyof typeof MaterialCommunityIcons.glyphMap;
type Tab = "lessons" | "flashcards";
type Tone = "primary" | "tertiary" | "secondary" | "streak";
const DECKS: { label: string; sub: string; route: string; icon: Icon; tone: Tone }[] = [
  { label: "Reading & Writing", sub: "Lessons from the language", route: "/lessons", icon: "book-open-variant", tone: "primary" },
  { label: "Listening", sub: "Tune your ear", route: "/listening", icon: "headphones", tone: "secondary" },
  { label: "Speaking", sub: "Say it out loud", route: "/speaking", icon: "microphone-variant", tone: "streak" },
];

export default function PracticeScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const [tab, setTab] = useState<Tab>("lessons");

  const toneColor = (t: Tone) =>
    t === "primary"
      ? theme.colors.primaryContainer
      : t === "tertiary"
      ? theme.colors.tertiaryContainer
      : t === "secondary"
      ? theme.colors.secondaryContainer
      : theme.colors.streakContainer;
  const onToneColor = (t: Tone) =>
    t === "primary"
      ? theme.colors.onPrimaryContainer
      : t === "tertiary"
      ? theme.colors.onTertiaryContainer
      : t === "secondary"
      ? theme.colors.onSecondaryContainer
      : theme.colors.onStreakContainer;

  return (
    <AppScaffold title="Practice">
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <SegmentedButtons
          value={tab}
          onValueChange={(value) => setTab(value as Tab)}
          style={styles.tabs}
          buttons={[
            { value: "lessons", label: "Lessons", icon: "book-open-variant" },
            { value: "flashcards", label: "Flashcards", icon: "cards-outline" },
          ]}
        />

        {tab === "flashcards" ? (
          <VocabDeckList />
        ) : (
          DECKS.map((deck) => {
            const inner = (
              <View style={styles.deckInner}>
                <MaterialCommunityIcons name={deck.icon} size={26} color={onToneColor(deck.tone)} />
                <View style={{ flex: 1 }}>
                  <Text variant="titleSmall" style={{ color: onToneColor(deck.tone) }}>
                    {deck.label}
                  </Text>
                  <Text variant="bodySmall" style={{ color: onToneColor(deck.tone), opacity: 0.85 }}>
                    {deck.sub}
                  </Text>
                </View>
                <MaterialCommunityIcons name="chevron-right" size={24} color={onToneColor(deck.tone)} />
              </View>
            );
            return (
              <Surface key={deck.label} elevation={0} style={[styles.deck, { backgroundColor: toneColor(deck.tone) }]}>
                <TouchableRipple onPress={() => router.push(deck.route as any)} style={styles.deckRipple}>
                  {inner}
                </TouchableRipple>
              </Surface>
            );
          })
        )}
      </ScrollView>
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  container: { paddingTop: 8, paddingBottom: 28 },
  tabs: { marginHorizontal: 16, marginTop: 8, marginBottom: 20 },
  deck: { marginHorizontal: 16, borderRadius: 20, marginBottom: 12 },
  deckRipple: { borderRadius: 20 },
  deckInner: { flexDirection: "row", alignItems: "center", padding: 16, gap: 14 },
});
