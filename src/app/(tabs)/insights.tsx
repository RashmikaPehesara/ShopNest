import { useAuth, useUser } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useMemo } from "react";
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGlassPopup } from "@/components/GlassPopup";
import { ScreenBackground } from "@/components/ScreenBackground";
import { CATEGORY_COLORS, useAppTheme } from "@/lib/theme";
import { useGroceryStore } from "@/store/groceryStore";
import { CATEGORIES } from "@/types/grocery";

export default function InsightsScreen() {
  const { signOut, getToken } = useAuth();
  const { user } = useUser();
  const router = useRouter();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { showPopup } = useGlassPopup();

  const items = useGroceryStore((s) => s.items);
  const clearCompleted = useGroceryStore((s) => s.clearCompleted);
  const reset = useGroceryStore((s) => s.reset);

  const {
    totalCount,
    completedCount,
    pendingCount,
    completionRate,
    highPriorityRemaining,
    categoryCounts,
  } = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const cat of CATEGORIES) {
      counts[cat] = 0;
    }

    let completed = 0;
    let highRemaining = 0;
    for (const item of items) {
      if (item.completed) {
        completed++;
      } else if (item.priority === "High") {
        highRemaining++;
      }
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }

    const total = items.length;
    const pending = total - completed;
    const rate = total > 0 ? Math.round((completed / total) * 100) : 0;

    const sortedCategories = CATEGORIES.map((category) => ({
      category,
      count: counts[category] ?? 0,
      color: CATEGORY_COLORS[category],
    })).sort((a, b) => b.count - a.count);

    return {
      totalCount: total,
      completedCount: completed,
      pendingCount: pending,
      completionRate: rate,
      highPriorityRemaining: highRemaining,
      categoryCounts: sortedCategories,
    };
  }, [items]);

  const displayName =
    user?.fullName?.trim() ||
    user?.firstName?.trim() ||
    user?.username ||
    "Shopper";
  const email =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses?.[0]?.emailAddress ??
    "";
  const initial = displayName.charAt(0).toUpperCase() || "S";
  const hasRealAvatar = Boolean(user?.hasImage && user?.imageUrl);

  const handleSignOut = () => {
    showPopup({
      title: "Sign Out",
      message: "Are you sure you want to sign out?",
      variant: "destructive",
      icon: "log-out-outline",
      buttons: [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: async () => {
            await signOut();
            reset();
            router.replace("/(auth)/sign-in");
          },
        },
      ],
    });
  };

  const handleClearCompleted = () => {
    if (completedCount === 0) {
      showPopup({
        title: "Nothing to Clear",
        message: "There are no completed items to remove.",
        variant: "info",
      });
      return;
    }

    showPopup({
      title: "Clear Completed Items",
      message: `Remove ${completedCount} completed item${completedCount === 1 ? "" : "s"} from your list?`,
      variant: "destructive",
      icon: "trash-outline",
      buttons: [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          style: "destructive",
          onPress: () => void clearCompleted(getToken),
        },
      ],
    });
  };

  return (
    <ScreenBackground>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          {
            paddingTop: insets.top + 12,
            paddingBottom: Math.max(insets.bottom, 12) + 104,
          },
        ]}
        showsVerticalScrollIndicator={false}
      >
        <TouchableOpacity
          accessibilityRole="button"
          accessibilityLabel="Open profile settings"
          activeOpacity={0.85}
          onPress={() => router.push("/settings")}
          style={[
            styles.profileCard,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          {hasRealAvatar ? (
            <Image
              source={{ uri: user?.imageUrl }}
              style={styles.avatar}
              contentFit="cover"
            />
          ) : (
            <View
              style={[styles.avatar, { backgroundColor: theme.avatarBg }]}
            >
              <Text style={styles.avatarInitial}>{initial}</Text>
            </View>
          )}

          <View style={styles.profileInfo}>
            <Text style={[styles.profileEyebrow, { color: theme.textFaint }]}>
              SIGNED IN AS
            </Text>
            <Text
              numberOfLines={1}
              style={[styles.profileName, { color: theme.text }]}
            >
              {displayName}
            </Text>
            {email ? (
              <Text
                numberOfLines={1}
                style={[styles.profileEmail, { color: theme.textMuted }]}
              >
                {email}
              </Text>
            ) : null}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Sign out"
            hitSlop={6}
            onPress={(e) => {
              e.stopPropagation();
              handleSignOut();
            }}
            style={[styles.signOutBtn, { backgroundColor: theme.dangerBg }]}
          >
            <Ionicons
              name="log-out-outline"
              size={18}
              color={theme.dangerIcon}
            />
          </Pressable>
        </TouchableOpacity>

        <View style={styles.kpiRow}>
          <View
            style={[
              styles.kpiCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View
              style={[styles.kpiIconBox, { backgroundColor: theme.iconBoxBg }]}
            >
              <Ionicons
                name="time-outline"
                size={18}
                color={theme.iconBoxTint}
              />
            </View>
            <Text style={[styles.kpiLabel, { color: theme.textFaint }]}>
              PENDING
            </Text>
            <Text style={[styles.kpiValue, { color: theme.text }]}>
              {pendingCount}
            </Text>
          </View>

          <View
            style={[
              styles.kpiCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View
              style={[styles.kpiIconBox, { backgroundColor: theme.iconBoxBg }]}
            >
              <Ionicons
                name="checkmark"
                size={18}
                color={theme.iconBoxTint}
              />
            </View>
            <Text style={[styles.kpiLabel, { color: theme.textFaint }]}>
              COMPLETED
            </Text>
            <Text style={[styles.kpiValue, { color: theme.text }]}>
              {completedCount}
            </Text>
          </View>

          <View
            style={[
              styles.kpiCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View
              style={[styles.kpiIconBox, { backgroundColor: theme.iconBoxBg }]}
            >
              <Ionicons name="layers" size={17} color={theme.iconBoxTint} />
            </View>
            <Text style={[styles.kpiLabel, { color: theme.textFaint }]}>
              TOTAL
            </Text>
            <Text style={[styles.kpiValue, { color: theme.text }]}>
              {totalCount}
            </Text>
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              Completion rate
            </Text>
            <Text style={[styles.rateValue, { color: theme.accent }]}>
              {completionRate}%
            </Text>
          </View>
          <View
            style={[
              styles.progressTrack,
              { backgroundColor: theme.progressTrack, marginTop: 12 },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${completionRate}%`,
                  backgroundColor: theme.completionFill,
                },
              ]}
            />
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={[styles.rowBetween, { marginBottom: 14 }]}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              Items by category
            </Text>
            <Text style={[styles.groupsLabel, { color: theme.textFaint }]}>
              {CATEGORIES.length} GROUPS
            </Text>
          </View>

          <View style={styles.categoryList}>
            {categoryCounts.map(({ category, count, color }) => {
              const barPct =
                totalCount > 0 ? Math.round((count / totalCount) * 100) : 0;
              return (
                <View key={category} style={styles.categoryRow}>
                  <View style={styles.rowBetween}>
                    <Text style={[styles.categoryName, { color: theme.text }]}>
                      {category}
                    </Text>
                    <Text
                      style={[styles.categoryCount, { color: theme.textMuted }]}
                    >
                      {count}
                    </Text>
                  </View>
                  <View
                    style={[
                      styles.categoryTrack,
                      { backgroundColor: theme.progressTrack },
                    ]}
                  >
                    <View
                      style={[
                        styles.categoryFill,
                        {
                          width: `${barPct}%`,
                          backgroundColor: color,
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })}
          </View>
        </View>

        <View
          style={[
            styles.card,
            { backgroundColor: theme.card, borderColor: theme.border },
          ]}
        >
          <View style={styles.rowBetween}>
            <Text style={[styles.cardTitle, { color: theme.text }]}>
              High priority remaining
            </Text>
            <View
              style={[styles.actionBadge, { backgroundColor: theme.highBg }]}
            >
              <Text style={[styles.actionText, { color: theme.highText }]}>
                ACTION
              </Text>
            </View>
          </View>
          <Text style={[styles.highValue, { color: theme.text }]}>
            {highPriorityRemaining}
          </Text>
          <Text style={[styles.highSub, { color: theme.textMuted }]}>
            Handle these first for a smoother trip.
          </Text>
        </View>

        <TouchableOpacity
          accessibilityRole="button"
          activeOpacity={0.85}
          onPress={handleClearCompleted}
          style={[
            styles.clearBtn,
            {
              backgroundColor: theme.accent,
              opacity: completedCount === 0 ? 0.55 : 1,
            },
          ]}
        >
          <Text style={[styles.clearText, { color: theme.accentText }]}>
            Clear completed items
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
    gap: 13,
  },
  profileCard: {
    borderRadius: 24,
    borderWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 15,
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    color: "#FFFFFF",
    fontSize: 22,
    fontWeight: "700",
  },
  profileInfo: {
    flex: 1,
  },
  profileEyebrow: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
    marginBottom: 2,
  },
  profileName: {
    fontSize: 16.5,
    fontWeight: "800",
  },
  profileEmail: {
    fontSize: 12.5,
    marginTop: 1,
  },
  signOutBtn: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  kpiRow: {
    flexDirection: "row",
    gap: 10,
  },
  kpiCard: {
    flex: 1,
    borderRadius: 22,
    borderWidth: 1,
    padding: 14,
  },
  kpiIconBox: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  kpiLabel: {
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  kpiValue: {
    fontSize: 26,
    fontWeight: "800",
  },
  card: {
    borderRadius: 22,
    borderWidth: 1,
    padding: 16,
  },
  rowBetween: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  cardTitle: {
    fontSize: 14.5,
    fontWeight: "700",
  },
  rateValue: {
    fontSize: 14.5,
    fontWeight: "800",
  },
  progressTrack: {
    height: 9,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  groupsLabel: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 1,
  },
  categoryList: {
    gap: 13,
  },
  categoryRow: {
    gap: 6,
  },
  categoryName: {
    fontSize: 13.5,
    fontWeight: "600",
  },
  categoryCount: {
    fontSize: 13,
    fontWeight: "600",
  },
  categoryTrack: {
    height: 7,
    borderRadius: 999,
    overflow: "hidden",
  },
  categoryFill: {
    height: "100%",
    borderRadius: 999,
  },
  actionBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  actionText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.8,
  },
  highValue: {
    fontSize: 28,
    fontWeight: "800",
    marginTop: 8,
  },
  highSub: {
    fontSize: 13,
    marginTop: 6,
  },
  clearBtn: {
    height: 52,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  clearText: {
    fontSize: 15,
    fontWeight: "800",
  },
});
