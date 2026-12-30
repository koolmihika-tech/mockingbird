import { MaterialCommunityIcons } from "@expo/vector-icons";
import * as AppleAuthentication from "expo-apple-authentication";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Appbar, Button, Card, Modal, Portal, Surface, Text, TextInput } from "react-native-paper";
import { AppScaffold } from "../../components/AppScaffold";
import { useAppTheme } from "../../constants/theme";
import { useSupabaseAuth } from "../../context/SupabaseAuth";
import { getGrade, getUnlockedGrades, GRADES } from "../../data/curriculum";
import { SONGS, type Song } from "../../data/songs";
import { useLevelProgress } from "../../hooks/useLevelProgress";
import { fetchStartedSongIds } from "../../Supabase/services/activityHistory";
import { getLoginStreak } from "../../Supabase/services/streak";

export default function Home() {
  const router = useRouter();
  const theme = useAppTheme();
  const { user, login, signup, loginWithGoogle, loginWithApple, logout, isLoading } = useSupabaseAuth();
  const { currentLevelName } = useLevelProgress();
  // The auth modal has two tabs — "login" and "signup" — the user picks up front.
  // `notice` carries the in-modal message (errors, or a nudge to the other tab).
  const [modalOpen, setModalOpen] = useState(false);
  const [mode, setMode] = useState<"login" | "signup">("login");
  const [notice, setNotice] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [streak, setStreak] = useState<number | null>(null);
  // Song ids the user has played at least once — splits the two song rows below.
  const [startedIds, setStartedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) {
      setStreak(null);
      setStartedIds(new Set());
      return;
    }
    getLoginStreak(user.id)
      .then(setStreak)
      .catch(() => setStreak(null));
    fetchStartedSongIds(user.id)
      .then(setStartedIds)
      .catch(() => setStartedIds(new Set()));
  }, [user]);

  // iOS only; false everywhere else, which hides the button.
  const [appleAvailable, setAppleAvailable] = useState(false);
  useEffect(() => {
    AppleAuthentication.isAvailableAsync()
      .then(setAppleAvailable)
      .catch(() => setAppleAvailable(false));
  }, []);

  function openModal() {
    setEmail("");
    setPassword("");
    setUsername("");
    setMode("login");
    setNotice(null);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setNotice(null);
  }

  function switchMode(next: "login" | "signup") {
    setMode(next);
    setNotice(null);
  }

  async function handleSubmit() {
    setNotice(null);
    if (mode === "login") {
      const res = await login(email, password);
      if (res.ok) {
        closeModal();
      } else if (/invalid login|invalid credentials|not found|no user/i.test(res.error ?? "")) {
        setNotice("We couldn't log you in. Check your details, or switch to Sign up.");
      } else {
        setNotice(res.error ?? "Login failed");
      }
    } else {
      const res = await signup(email, password, username.trim() || undefined);
      if (res.ok) {
        closeModal();
      } else if (/already registered|already exists|user already/i.test(res.error ?? "")) {
        // The email is actually taken — send them back to logging in.
        setMode("login");
        setNotice("An account already exists for this email. Please log in.");
      } else {
        setNotice(res.error ?? "Sign up failed");
      }
    }
  }

  // Google covers both log in and sign up. Failures already raise a native alert
  // in the service, and a cancelled browser sheet just leaves the modal open.
  async function handleGoogle() {
    setNotice(null);
    const res = await loginWithGoogle();
    if (res.ok) closeModal();
  }

  async function handleApple() {
    if (isLoading) return;
    setNotice(null);
    const res = await loginWithApple();
    if (res.ok) closeModal();
    else if (res.error) setNotice(res.error);
  }

  const displayName = user?.user_metadata?.display_name ?? null;

  // Only songs up to the learner's own CEFR grade, so the library grows as
  // they progress and nothing already reached goes away (data/curriculum.ts).
  const { unlockedSongs, hasSongsAhead } = useMemo(() => {
    const grades = getUnlockedGrades(currentLevelName);
    const top = grades[grades.length - 1];
    const gradeOf = (song: Song) => getGrade(song.level);
    return {
      unlockedSongs: SONGS.filter((song) => {
        const grade = gradeOf(song);
        return !!grade && grades.includes(grade);
      }),
      // Whether any song is still to come, which is what the hint promises.
      hasSongsAhead: SONGS.some((song) => {
        const grade = gradeOf(song);
        return !!grade && GRADES.indexOf(grade) > GRADES.indexOf(top);
      }),
    };
  }, [currentLevelName]);

  const continueSongs = unlockedSongs.filter((song) => startedIds.has(song.id));
  const startSongs = unlockedSongs.filter((song) => !startedIds.has(song.id));

  const renderSongTile = (song: Song) => (
    <Pressable key={song.id} style={styles.songTile} onPress={() => router.push(`/song/${song.id}` as any)}>
      <Surface style={[styles.songCover, { backgroundColor: song.coverColor }]} elevation={1}>
        <MaterialCommunityIcons name="music" size={32} color="#3B2A1F" />
      </Surface>
      <Text variant="labelLarge" numberOfLines={1} style={[styles.songTileName, { color: theme.colors.onBackground }]}>
        {song.displayName ?? song.name}
      </Text>
      <Text variant="bodySmall" numberOfLines={1} style={[styles.songTileArtist, { color: theme.colors.onSurfaceVariant }]}>
        {song.displayName ? "—" : song.artist}
      </Text>
    </Pressable>
  );

  const authActions = isLoading ? null : user ? (
    <Appbar.Action icon="logout" onPress={logout} accessibilityLabel="Log out" />
  ) : (
    <Appbar.Action icon="account-plus" onPress={openModal} accessibilityLabel="Log in or sign up" />
  );

  return (
    <AppScaffold title="Mockingbird" rightActions={authActions}>
      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        {/* Hero greeting */}
        <Card mode="contained" style={[styles.hero, { backgroundColor: theme.colors.primaryContainer }]}>
          <Card.Content>
            <Text variant="headlineSmall" style={{ color: theme.colors.onPrimaryContainer }}>
              {displayName ? `¡Hola, ${displayName}!` : "¡Hola! 👋"}
            </Text>
            <Text variant="bodyMedium" style={{ color: theme.colors.onPrimaryContainer, marginTop: 4, opacity: 0.85 }}>
              Learn Spanish through the music you love.
            </Text>
            <View style={styles.streakRow}>
              {user ? (
                <View style={[styles.streakPill, { backgroundColor: theme.colors.streak }]}>
                  <MaterialCommunityIcons name="fire" size={18} color={theme.colors.onStreak} />
                  <Text variant="labelLarge" style={{ color: theme.colors.onStreak }}>
                    {streak ?? 0} day streak
                  </Text>
                </View>
              ) : (
                <Pressable
                  onPress={openModal}
                  style={({ pressed }) => [
                    styles.streakPill,
                    styles.signInPill,
                    { backgroundColor: theme.colors.streak },
                    pressed && { opacity: 0.85 },
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel="Click here to sign in and get started!"
                >
                  <Text variant="labelLarge" style={{ color: theme.colors.onStreak }}>
                    Click here to sign in and get started!
                  </Text>
                </Pressable>
              )}
            </View>
          </Card.Content>
        </Card>

        {/* Continue a song — songs the user has already started */}
        <View style={styles.sectionHeaderRow}>
          <Text variant="titleMedium" style={{ color: theme.colors.onBackground }}>
            Continue a song
          </Text>
        </View>
        {continueSongs.length === 0 ? (
          <Text variant="bodySmall" style={[styles.emptyRow, { color: theme.colors.onSurfaceVariant }]}>
            You haven&apos;t started any songs yet.
          </Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carouselContent}>
            {continueSongs.map(renderSongTile)}
          </ScrollView>
        )}

        {/* Start a song — songs the user has not opened yet */}
        <View style={styles.sectionHeaderRow}>
          <Text variant="titleMedium" style={{ color: theme.colors.onBackground }}>
            Start a song
          </Text>
        </View>
        {startSongs.length === 0 ? (
          <Text variant="bodySmall" style={[styles.emptyRow, { color: theme.colors.onSurfaceVariant }]}>
            You&apos;ve started every song. ¡Bravo!
          </Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.carouselContent}>
            {startSongs.map(renderSongTile)}
          </ScrollView>
        )}
        {hasSongsAhead && (
          <Text variant="bodySmall" style={[styles.lockedHint, { color: theme.colors.onSurfaceVariant }]}>
            Keep completing levels to unlock more songs!
          </Text>
        )}

        {/* Do a lesson */}
        <View style={styles.sectionHeaderRow}>
          <Text variant="titleMedium" style={{ color: theme.colors.onBackground }}>
            Do a lesson
          </Text>
        </View>
        <Button
          mode="contained"
          icon="book-open-variant"
          onPress={() => router.push("/practice")}
          style={styles.lessonButton}
          contentStyle={styles.lessonButtonContent}
        >
          Lessons
        </Button>
      </ScrollView>

      {/* Login / Sign up modal */}
      <Portal>
        <Modal
          visible={modalOpen}
          onDismiss={closeModal}
          contentContainerStyle={[styles.modalBox, { backgroundColor: theme.colors.surface }]}
        >
          <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined}>
            <Text variant="headlineSmall" style={{ color: theme.colors.onSurface, marginBottom: 16 }}>
              {mode === "signup" ? "Create your account" : "Log in to your account"}
            </Text>

            <View style={styles.tabRow}>
              {(["login", "signup"] as const).map((tab) => {
                const active = mode === tab;
                return (
                  <Pressable
                    key={tab}
                    onPress={() => switchMode(tab)}
                    style={[
                      styles.tab,
                      { borderBottomColor: active ? theme.colors.primary : "transparent" },
                    ]}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: active }}
                  >
                    <Text
                      variant="labelLarge"
                      style={{
                        color: active ? theme.colors.onSurface : theme.colors.onSurfaceVariant,
                        textAlign: "center",
                      }}
                    >
                      {tab === "login" ? "Log in" : "Sign up"}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            {mode === "signup" && (
              <TextInput
                mode="outlined"
                label="Username"
                autoCapitalize="none"
                value={username}
                onChangeText={setUsername}
                style={styles.input}
              />
            )}
            <TextInput
              mode="outlined"
              label="Email"
              autoCapitalize="none"
              keyboardType="email-address"
              value={email}
              onChangeText={setEmail}
              style={styles.input}
            />
            <TextInput
              mode="outlined"
              label="Password"
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              style={styles.input}
            />
            {notice && (
              <Text variant="bodySmall" style={{ color: theme.colors.error, marginBottom: 8 }}>
                {notice}
              </Text>
            )}
            <Button mode="contained" onPress={handleSubmit} loading={isLoading} disabled={isLoading} style={styles.modalBtn}>
              {mode === "signup" ? "Create account" : "Log in"}
            </Button>
            <View style={styles.dividerRow}>
              <View style={[styles.dividerLine, { backgroundColor: theme.colors.outlineVariant }]} />
              <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                or
              </Text>
              <View style={[styles.dividerLine, { backgroundColor: theme.colors.outlineVariant }]} />
            </View>
            {appleAvailable && (
              <AppleAuthentication.AppleAuthenticationButton
                // Remounted per tab: the native button's label is fixed once created.
                key={`${mode}-${theme.dark}`}
                buttonType={
                  mode === "signup"
                    ? AppleAuthentication.AppleAuthenticationButtonType.SIGN_UP
                    : AppleAuthentication.AppleAuthenticationButtonType.SIGN_IN
                }
                buttonStyle={
                  theme.dark
                    ? AppleAuthentication.AppleAuthenticationButtonStyle.WHITE
                    : AppleAuthentication.AppleAuthenticationButtonStyle.BLACK
                }
                cornerRadius={20}
                style={styles.appleBtn}
                onPress={handleApple}
              />
            )}
            <Button
              mode="outlined"
              icon="google"
              onPress={handleGoogle}
              disabled={isLoading}
              style={styles.modalBtn}
            >
              {mode === "signup" ? "Sign up with Google" : "Log in with Google"}
            </Button>
            <Button mode="text" onPress={closeModal}>
              Cancel
            </Button>
            <Button
              mode="text"
              compact
              onPress={() => {
                closeModal();
                router.push("/privacy" as any);
              }}
            >
              Privacy policy
            </Button>
          </KeyboardAvoidingView>
        </Modal>
      </Portal>
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  scrollContent: { paddingBottom: 24 },
  hero: { marginHorizontal: 16, marginTop: 8, borderRadius: 24 },
  streakRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginTop: 16, gap: 12 },
  streakPill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  signInPill: { paddingHorizontal: 24, paddingVertical: 10 },
  sectionHeaderRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingTop: 22,
    paddingBottom: 8,
  },
  carouselContent: { paddingHorizontal: 20, gap: 16 },
  emptyRow: { paddingHorizontal: 20, paddingVertical: 4 },
  lockedHint: { paddingHorizontal: 20, paddingTop: 10, fontStyle: "italic" },
  songTile: { width: 116, alignItems: "center" },
  songCover: {
    width: 108,
    height: 108,
    borderRadius: 20,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  songTileName: { textAlign: "center", width: 108 },
  songTileArtist: { textAlign: "center", width: 108, marginTop: 2 },
  lessonButton: { marginHorizontal: 20, marginTop: 2, borderRadius: 18 },
  lessonButtonContent: { height: 56 },
  modalBox: { marginHorizontal: 24, borderRadius: 28, padding: 24 },
  tabRow: { flexDirection: "row", marginBottom: 20 },
  tab: { flex: 1, paddingVertical: 10, borderBottomWidth: 2 },
  input: { marginBottom: 12 },
  modalBtn: { marginBottom: 10 },
  appleBtn: { width: "100%", height: 44, marginBottom: 10 },
  dividerRow: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 10 },
  dividerLine: { flex: 1, height: StyleSheet.hairlineWidth },
});
