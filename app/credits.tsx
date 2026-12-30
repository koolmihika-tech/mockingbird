import { Linking, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { AppScaffold } from "../components/AppScaffold";
import { useAppTheme } from "../constants/theme";
import {
  ATTRIBUTION_INTRO,
  CREDIT_SECTIONS,
  DECK_LICENSE,
  DECK_LICENSE_TITLE,
  DISCLAIMER,
  type Credit,
} from "../data/credits";
import { PRIVACY_CONTACT_EMAIL } from "../data/privacyPolicy";

export default function CreditsScreen() {
  const theme = useAppTheme();
  const heading = { color: theme.colors.onBackground };
  const body = { color: theme.colors.onSurfaceVariant };

  return (
    <AppScaffold title="Credits" back>
      <ScrollView contentContainerStyle={styles.container}>
        <Text variant="headlineSmall" style={heading}>
          Disclaimer
        </Text>
        <View style={styles.paragraphs}>
          {DISCLAIMER.map((paragraph) => (
            <Text key={paragraph} variant="bodyMedium" style={body}>
              {paragraph}
            </Text>
          ))}
        </View>

        <Text variant="headlineSmall" style={[heading, styles.section]}>
          Data & attribution
        </Text>
        <View style={styles.paragraphs}>
          <Text variant="bodyMedium" style={body}>
            {ATTRIBUTION_INTRO}
          </Text>
        </View>

        {CREDIT_SECTIONS.map((section) => (
          <View key={section.title} style={[styles.section, styles.credits]}>
            <Text variant="titleMedium" style={heading}>
              {section.title}
            </Text>
            {section.credits.map((credit) => (
              <CreditItem key={credit.name} credit={credit} />
            ))}
          </View>
        ))}

        {!!PRIVACY_CONTACT_EMAIL && (
          <View style={styles.section}>
            <Text variant="titleMedium" style={heading}>
              Rights holders
            </Text>
            <Text variant="bodyMedium" style={[body, styles.paragraphs]}>
              If you are a rights holder and believe content should be removed, please contact us at{" "}
              <LinkText label={PRIVACY_CONTACT_EMAIL} url={`mailto:${PRIVACY_CONTACT_EMAIL}`} /> and we will address the
              request promptly.
            </Text>
          </View>
        )}

        <View style={styles.section}>
          <Text variant="titleMedium" style={heading}>
            {DECK_LICENSE_TITLE}
          </Text>
          <View style={styles.paragraphs}>
            {DECK_LICENSE.map((paragraph) => (
              <Text key={paragraph} variant="bodySmall" style={body}>
                {paragraph}
              </Text>
            ))}
          </View>
        </View>
      </ScrollView>
    </AppScaffold>
  );
}

function CreditItem({ credit }: { credit: Credit }) {
  const theme = useAppTheme();
  const body = { color: theme.colors.onSurfaceVariant };
  return (
    <View style={styles.credit}>
      <Text variant="titleSmall" style={{ color: theme.colors.onBackground }}>
        {credit.url ? <LinkText label={credit.name} url={credit.url} /> : credit.name}
      </Text>
      <Text variant="bodyMedium" style={body}>
        {credit.detail}
      </Text>
      {credit.license && (
        <Text variant="bodySmall" style={body}>
          License:{" "}
          {credit.license.url ? <LinkText label={credit.license.name} url={credit.license.url} /> : credit.license.name}
        </Text>
      )}
    </View>
  );
}

function LinkText({ label, url }: { label: string; url: string }) {
  const theme = useAppTheme();
  return (
    <Text style={{ color: theme.colors.primary }} accessibilityRole="link" onPress={() => void Linking.openURL(url)}>
      {label}
    </Text>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 40 },
  section: { marginTop: 24 },
  paragraphs: { marginTop: 8, gap: 8 },
  credits: { gap: 14 },
  credit: { gap: 2 },
});
