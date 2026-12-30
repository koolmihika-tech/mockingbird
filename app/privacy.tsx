import { Linking, ScrollView, StyleSheet, View } from "react-native";
import { Surface, Switch, Text } from "react-native-paper";
import { AppScaffold } from "../components/AppScaffold";
import { useAppTheme } from "../constants/theme";
import { useAiConsent, type AiFeature } from "../context/AiConsent";
import { PRIVACY_CONTACT_EMAIL, PRIVACY_LAST_UPDATED, PRIVACY_SECTIONS } from "../data/privacyPolicy";

const AI_SWITCHES: { feature: AiFeature; label: string; detail: string }[] = [
  { feature: "voice", label: "AI pronunciation scoring", detail: "Sends your recordings to our speech model on Modal" },
  { feature: "writing", label: "AI writing feedback", detail: "Sends your sentences to Google's Gemini AI" },
];

export default function PrivacyScreen() {
  const theme = useAppTheme();
  const { choices, setChoice } = useAiConsent();
  const heading = { color: theme.colors.onBackground };
  const body = { color: theme.colors.onSurfaceVariant };

  return (
    <AppScaffold title="Privacy" back>
      <ScrollView contentContainerStyle={styles.container}>
        <Surface style={[styles.switches, { backgroundColor: theme.colors.surfaceVariant }]} elevation={0}>
          {AI_SWITCHES.map(({ feature, label, detail }) => (
            <View key={feature} style={styles.switchRow}>
              <View style={styles.switchText}>
                <Text variant="titleSmall" style={{ color: theme.colors.onSurface }}>
                  {label}
                </Text>
                <Text variant="bodySmall" style={body}>
                  {detail}
                </Text>
              </View>
              <Switch
                value={choices[feature] === "granted"}
                onValueChange={(on) => void setChoice(feature, on ? "granted" : "denied")}
                accessibilityLabel={label}
              />
            </View>
          ))}
        </Surface>

        <Text variant="headlineSmall" style={heading}>
          Privacy policy
        </Text>
        <Text variant="bodySmall" style={body}>
          Last updated {PRIVACY_LAST_UPDATED}
        </Text>

        {PRIVACY_SECTIONS.map((section) => (
          <View key={section.title} style={styles.section}>
            <Text variant="titleMedium" style={heading}>
              {section.title}
            </Text>
            {section.body.map((paragraph) => (
              <Text key={paragraph} variant="bodyMedium" style={body}>
                {paragraph}
              </Text>
            ))}
          </View>
        ))}

        {!!PRIVACY_CONTACT_EMAIL && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={heading}>
              Contact
            </Text>
            <Text
              variant="bodyMedium"
              style={{ color: theme.colors.primary }}
              accessibilityRole="link"
              onPress={() => void Linking.openURL(`mailto:${PRIVACY_CONTACT_EMAIL}`)}
            >
              {PRIVACY_CONTACT_EMAIL}
            </Text>
          </View>
        )}
      </ScrollView>
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 },
  switches: { borderRadius: 16, padding: 16, gap: 16, marginBottom: 24 },
  switchRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  switchText: { flex: 1, gap: 2 },
  section: { marginTop: 20, gap: 8 },
});
