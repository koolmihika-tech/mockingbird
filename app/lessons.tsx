import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, View } from "react-native";
import { Text } from "react-native-paper";
import { AppScaffold } from "../components/AppScaffold";
import { LevelCarousel } from "../components/LevelCarousel";
import { useAppTheme, type AppTheme } from "../constants/theme";
import { TOPIC_ICONS } from "../constants/topicIcons";
import { useLevelProgress } from "../hooks/useLevelProgress";

export default function LessonsScreen() {
  const router = useRouter();
  const theme = useAppTheme();
  const styles = useMemo(() => makeStyles(theme), [theme]);
  const { levels, currentLevelName, isGoalComplete, statusOf, isLevelLocked } = useLevelProgress();
  const [activeIndex, setActiveIndex] = useState(0);

  const active = levels[activeIndex];
  const activeLocked = isLevelLocked(active.levelName);

  return (
    <AppScaffold title="Lessons" back>
      <ScrollView contentContainerStyle={styles.page} showsVerticalScrollIndicator={false}>
        <LevelCarousel
          levels={levels}
          statusOf={statusOf}
          isLevelLocked={isLevelLocked}
          initialLevelName={currentLevelName}
          onActiveChange={setActiveIndex}
        />

        {/* The level's vocab topics, as circles */}
        <View style={styles.panel}>
          {activeLocked && (
            <Text variant="bodyMedium" style={styles.lockedText}>
              Pass every lesson in Level {levels[activeIndex - 1].levelName} to unlock this level.
            </Text>
          )}
          <View style={styles.circleGrid}>
            {active.topics.map((topic) => {
              const complete = isGoalComplete(topic);
              return (
                <Pressable
                  key={topic.level_id}
                  style={styles.circleItem}
                  disabled={activeLocked}
                  onPress={() =>
                    router.push({
                      pathname: "/lessons/topic/[levelId]",
                      params: { levelId: topic.level_id },
                    } as any)
                  }
                >
                  <View
                    style={[
                      styles.circle,
                      complete && styles.circleComplete,
                      activeLocked && styles.circleLocked,
                    ]}
                  >
                    <MaterialCommunityIcons
                      name={activeLocked ? "lock" : TOPIC_ICONS[topic.topic]}
                      size={30}
                      color={
                        activeLocked
                          ? theme.colors.onSurfaceVariant
                          : complete
                            ? theme.colors.onPrimary
                            : theme.colors.primary
                      }
                    />
                    {complete && !activeLocked && (
                      <View style={styles.circleBadge}>
                        <MaterialCommunityIcons name="check-bold" size={12} color={theme.colors.onSuccess} />
                      </View>
                    )}
                  </View>
                  <Text variant="labelMedium" style={styles.circleLabel} numberOfLines={2}>
                    {topic.topics}
                  </Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </ScrollView>
    </AppScaffold>
  );
}

const makeStyles = (theme: AppTheme) =>
  StyleSheet.create({
    page: { paddingTop: 20, paddingBottom: 48 },

    // Parts panel
    panel: {
      marginTop: 24,
      marginHorizontal: 16,
      backgroundColor: theme.colors.surface,
      borderRadius: 28,
      paddingVertical: 28,
      paddingHorizontal: 16,
      borderWidth: 1,
      borderColor: theme.colors.outlineVariant,
    },
    lockedText: { color: theme.colors.onSurfaceVariant, textAlign: "center", marginBottom: 24 },
    circleGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      justifyContent: "space-around",
      rowGap: 32,
    },
    circleItem: { width: "45%", alignItems: "center" },
    circle: {
      width: 84,
      height: 84,
      borderRadius: 42,
      borderWidth: 1.5,
      borderColor: theme.colors.outlineVariant,
      backgroundColor: theme.colors.surfaceVariant,
      alignItems: "center",
      justifyContent: "center",
    },
    circleComplete: { backgroundColor: theme.colors.primary, borderColor: theme.colors.primary },
    circleLocked: { backgroundColor: theme.colors.surfaceDisabled, borderColor: theme.colors.outlineVariant },
    circleBadge: {
      position: "absolute",
      top: -2,
      right: -2,
      width: 22,
      height: 22,
      borderRadius: 11,
      backgroundColor: theme.colors.success,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 2,
      borderColor: theme.colors.surface,
    },
    circleLabel: { color: theme.colors.onSurface, textAlign: "center", marginTop: 10 },
  });
