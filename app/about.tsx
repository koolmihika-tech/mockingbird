import { Image } from "expo-image";
import { Linking, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { AppScaffold } from "../components/AppScaffold";
import { useAppTheme } from "../constants/theme";
import { ABOUT_PERSON, ABOUT_TEXT } from "../data/aboutUs";
import { PRIVACY_CONTACT_EMAIL } from "../data/privacyPolicy";

const PHOTO_SIZE = 132;

// The part of about-us.webp shown in the circle, as fractions of the (square)
// photo: its left and top edges and its width. Adjust when changing the photo.
const PHOTO_CROP = { left: 0.32, top: 0, size: 0.42 };
const FULL_PHOTO_SIZE = PHOTO_SIZE / PHOTO_CROP.size;

export default function AboutScreen() {
  const { colors } = useAppTheme();

  return (
    <AppScaffold title="About Us" back>
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.hero}>
          <View style={styles.heroText}>
            <Text style={[styles.greeting, { color: colors.primary }]} accessibilityRole="header">
              Hi, I&apos;m {ABOUT_PERSON.name}!
            </Text>
            <Text variant="labelLarge" style={{ color: colors.tertiary }}>
              {ABOUT_PERSON.role}
            </Text>
          </View>

          <View style={styles.photoWrap}>
            {/* A second circle peeking out from behind the photo */}
            <View style={[styles.photoShadow, { backgroundColor: colors.tertiaryContainer }]} />
            <View style={styles.photoCircle}>
              <Image
                source={require("../assets/images/about-us.webp")}
                style={styles.photo}
                accessibilityLabel={`Photo of ${ABOUT_PERSON.name}`}
              />
            </View>
          </View>
        </View>

        <Text variant="bodyLarge" style={[styles.about, { color: colors.onBackground }]}>
          {ABOUT_TEXT}
        </Text>

        <View style={styles.signOff}>
          {!!PRIVACY_CONTACT_EMAIL && (
            <>
              <Text style={[styles.heading, { color: colors.onBackground }]} accessibilityRole="header">
                Come say hi
              </Text>
              <Text
                variant="bodyLarge"
                style={{ color: colors.primary }}
                accessibilityRole="link"
                onPress={() => void Linking.openURL(`mailto:${PRIVACY_CONTACT_EMAIL}`)}
              >
                {PRIVACY_CONTACT_EMAIL}
              </Text>
            </>
          )}
          <Text style={[styles.signature, { color: colors.primary }]}>– {ABOUT_PERSON.name}</Text>
        </View>
      </ScrollView>
    </AppScaffold>
  );
}

const handwritten = { fontFamily: "Caveat_700Bold", fontWeight: "normal" } as const;

const styles = StyleSheet.create({
  container: {
    width: "100%",
    maxWidth: 600,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 48,
  },
  hero: { flexDirection: "row", alignItems: "flex-start", gap: 16 },
  heroText: { flex: 1, paddingTop: 8, gap: 6 },
  greeting: { ...handwritten, fontSize: 42, lineHeight: 48 },
  // Sits a little lower than the greeting so the two feel offset, not gridded.
  photoWrap: { width: PHOTO_SIZE, height: PHOTO_SIZE, marginTop: 24, marginRight: 8 },
  photoShadow: {
    position: "absolute",
    top: 8,
    left: 8,
    width: PHOTO_SIZE,
    height: PHOTO_SIZE,
    borderRadius: PHOTO_SIZE / 2,
  },
  photoCircle: { width: PHOTO_SIZE, height: PHOTO_SIZE, borderRadius: PHOTO_SIZE / 2, overflow: "hidden" },
  photo: {
    position: "absolute",
    left: -PHOTO_CROP.left * FULL_PHOTO_SIZE,
    top: -PHOTO_CROP.top * FULL_PHOTO_SIZE,
    width: FULL_PHOTO_SIZE,
    height: FULL_PHOTO_SIZE,
  },
  about: { marginTop: 24 },
  heading: { ...handwritten, fontSize: 30, lineHeight: 38 },
  signOff: { marginTop: 36, gap: 4 },
  signature: { ...handwritten, fontSize: 34, lineHeight: 44, marginTop: 20, alignSelf: "flex-end" },
});
