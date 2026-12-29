import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { ScrollView, StyleSheet, View } from "react-native";
import { ActivityIndicator, Card, Text, TouchableRipple } from "react-native-paper";
import { AppScaffold } from "../../components/AppScaffold";
import { useAppTheme } from "../../constants/theme";
import { useSupabaseAuth } from "../../context/SupabaseAuth";
import { getGrade, getUnlockedGrades } from "../../data/curriculum";
import { SONGS } from "../../data/songs";
import { useLevelProgress } from "../../hooks/useLevelProgress";
import { fetchStartedSongIds } from "../../Supabase/services/activityHistory";

export default function SongsScreen() {
  const theme = useAppTheme();
  const router = useRouter();
  const { user } = useSupabaseAuth();
  const { currentLevelName } = useLevelProgress();
  // Song ids the user has played at least once, so a song they have started is
  // always listed and can be marked as in progress.
  const [startedIds, setStartedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) {
      setStartedIds(new Set());
      return;
    }
    fetchStartedSongIds(user.id)
      .then(setStartedIds)
      .catch(() => setStartedIds(new Set()));
  }, [user]);

  // currentLevelName is undefined until the level and completed lessons load.
  const loadingLevel = !!user && !currentLevelName;

  // Every song up to the learner's CEFR grade — the same rule the Home screen
  // uses — plus any song they have already started, which must stay reachable
  // whatever their level says. Ordered with those in progress first, then by
  // level, so the list reads as a path.
  const visibleSongs = useMemo(() => {
    const grades = getUnlockedGrades(currentLevelName);
    return SONGS.filter((song) => {
      const grade = getGrade(song.level);
      return startedIds.has(song.id) || (!!grade && grades.includes(grade));
    }).sort(
      (a, b) =>
        Number(startedIds.has(b.id)) - Number(startedIds.has(a.id)) ||
        Number(a.level) - Number(b.level)
    );
  }, [currentLevelName, startedIds]);

  return (
    <AppScaffold title="Songs">
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {loadingLevel ? (
          <ActivityIndicator color={theme.colors.primary} style={{ marginTop: 20 }} />
        ) : visibleSongs.length === 0 ? (
          <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
            No songs available for your level yet.
          </Text>
        ) : (
          visibleSongs.map((song) => (
            <Card
              key={song.id}
              mode="outlined"
              style={[styles.songRow, { backgroundColor: theme.colors.surface, borderColor: theme.colors.outlineVariant }]}
            >
              <TouchableRipple onPress={() => router.push(`/songs/${song.id}` as any)} style={styles.songRipple} borderless>
                <View style={styles.songRowInner}>
                  <View style={[styles.songThumb, { backgroundColor: song.coverColor }]}>
                    <MaterialCommunityIcons name="music" size={22} color="#3B2A1F" />
                  </View>
                  <View style={styles.songInfo}>
                    <Text variant="titleSmall" style={{ color: theme.colors.onSurface }}>
                      {song.displayName ?? song.name}
                    </Text>
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                      {song.displayName ? "—" : song.artist}
                    </Text>
                    {startedIds.has(song.id) && (
                      <Text variant="labelSmall" style={{ color: theme.colors.primary }}>
                        In progress
                      </Text>
                    )}
                  </View>
                  <MaterialCommunityIcons name="chevron-right" size={22} color={theme.colors.onSurfaceVariant} />
                </View>
              </TouchableRipple>
            </Card>
          ))
        )}
      </ScrollView>
    </AppScaffold>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: 16, paddingTop: 8, paddingBottom: 24 },
  songRow: { borderRadius: 18, marginBottom: 10 },
  songRipple: { borderRadius: 18 },
  songRowInner: { flexDirection: "row", alignItems: "center", padding: 10, gap: 12 },
  songThumb: { width: 46, height: 46, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  songInfo: { flex: 1 },
});
