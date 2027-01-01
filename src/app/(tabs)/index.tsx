import { useAuth } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useMemo } from "react";
import {
  ActivityIndicator,
  FlatList,
  Platform,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGlassPopup } from "@/components/GlassPopup";
import { GroceryCard } from "@/components/GroceryCard";
import { ScreenBackground } from "@/components/ScreenBackground";
import { useAppTheme } from "@/lib/theme";
import { useGroceryStore } from "@/store/groceryStore";
import type { GroceryItem } from "@/types/grocery";

export default function GroceryListScreen() {
  const { getToken } = useAuth();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { showPopup } = useGlassPopup();

  const items = useGroceryStore((s) => s.items);
  const loading = useGroceryStore((s) => s.loading);
  const error = useGroceryStore((s) => s.error);
  const fetchItems = useGroceryStore((s) => s.fetchItems);
  const updateItem = useGroceryStore((s) => s.updateItem);
  const deleteItem = useGroceryStore((s) => s.deleteItem);
  const clearError = useGroceryStore((s) => s.clearError);

  const { pendingCount, completedCount, progress } = useMemo(() => {
    let completed = 0;
    for (const item of items) {
      if (item.completed) completed++;
    }
    const total = items.length;
    return {
      pendingCount: total - completed,
      completedCount: completed,
      progress: total > 0 ? completed / total : 0,
    };
  }, [items]);

  const handleToggle = useCallback(
    (item: GroceryItem) => {
      void updateItem(item.id, { completed: !item.completed }, getToken);
    },
    [getToken, updateItem]
  );

  const handleIncrement = useCallback(
    (item: GroceryItem) => {
      void updateItem(item.id, { quantity: item.quantity + 1 }, getToken);
    },
    [getToken, updateItem]
  );

  const handleDecrement = useCallback(
    (item: GroceryItem) => {
      if (item.quantity <= 1) return;
      void updateItem(item.id, { quantity: item.quantity - 1 }, getToken);
    },
    [getToken, updateItem]
  );

  const handleDelete = useCallback(
    (item: GroceryItem) => {
      showPopup({
        title: "Delete Item",
        message: `Remove "${item.name}" from your grocery list?`,
        variant: "destructive",
        icon: "trash-outline",
        buttons: [
          { text: "Cancel", style: "cancel" },
          {
            text: "Delete",
            style: "destructive",
            onPress: () => void deleteItem(item.id, getToken),
          },
        ],
      });
    },
    [deleteItem, getToken, showPopup]
  );

  const headerComponent = useMemo(
    () => (
      <View style={styles.headerBlock}>
        <View style={[styles.boardCard, { backgroundColor: theme.boardBg }]}>
          <Text style={[styles.boardEyebrow, { color: theme.boardSubtext }]}>
            TODAY
          </Text>
          <Text style={[styles.boardTitle, { color: theme.boardText }]}>
            Your Grocery Board
          </Text>
          <Text style={[styles.boardMeta, { color: theme.boardSubtext }]}>
            {pendingCount} pending · {completedCount} completed
          </Text>

          <View
            style={[
              styles.progressTrack,
              { backgroundColor: theme.boardProgressTrack },
            ]}
          >
            <View
              style={[
                styles.progressFill,
                {
                  width: `${Math.round(progress * 100)}%`,
                  backgroundColor: theme.boardProgressFill,
                },
              ]}
            />
          </View>
        </View>

        {error ? (
          <View
            style={[
              styles.errorBanner,
              { backgroundColor: theme.highBg, borderColor: theme.highText },
            ]}
          >
            <Text style={[styles.errorText, { color: theme.highText }]}>
              {error}
            </Text>
            <Pressable onPress={clearError} hitSlop={8}>
              <Ionicons name="close" size={18} color={theme.highText} />
            </Pressable>
          </View>
        ) : null}

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: theme.textMuted }]}>
            SHOPPING ITEMS
          </Text>
          <Text style={[styles.sectionCount, { color: theme.textFaint }]}>
            {pendingCount} active
          </Text>
        </View>
      </View>
    ),
    [theme, pendingCount, completedCount, progress, error, clearError]
  );

  const renderItem = useCallback(
    ({ item }: { item: GroceryItem }) => (
      <GroceryCard
        item={item}
        onToggle={handleToggle}
        onIncrement={handleIncrement}
        onDecrement={handleDecrement}
        onDelete={handleDelete}
      />
    ),
    [handleToggle, handleIncrement, handleDecrement, handleDelete]
  );

  return (
    <ScreenBackground>
      <FlatList
        data={items}
        keyExtractor={(item) => String(item.id)}
        renderItem={renderItem}
        ListHeaderComponent={headerComponent}
        removeClippedSubviews={Platform.OS === "android"}
        initialNumToRender={10}
        maxToRenderPerBatch={10}
        windowSize={5}
        ListEmptyComponent={
          loading ? (
            <View style={styles.emptyBox}>
              <ActivityIndicator size="large" color={theme.accent} />
            </View>
          ) : (
            <View
              style={[
                styles.emptyCard,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <Ionicons
                name="basket-outline"
                size={36}
                color={theme.textFaint}
              />
              <Text style={[styles.emptyTitle, { color: theme.text }]}>
                Your list is empty
              </Text>
              <Text style={[styles.emptySub, { color: theme.textMuted }]}>
                Head to the Planner tab to add your first grocery item.
              </Text>
            </View>
          )
        }
        refreshControl={
          <RefreshControl
            refreshing={loading && items.length > 0}
            onRefresh={() => void fetchItems(getToken, { force: true })}
            tintColor={theme.accent}
          />
        }
        contentContainerStyle={[
          styles.listContent,
          {
            paddingTop: insets.top + 12,
            paddingBottom: Math.max(insets.bottom, 12) + 96,
          },
        ]}
        showsVerticalScrollIndicator={false}
      />
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  listContent: {
    paddingHorizontal: 16,
  },
  headerBlock: {
    marginBottom: 12,
  },
  boardCard: {
    borderRadius: 24,
    paddingHorizontal: 20,
    paddingVertical: 19,
  },
  boardEyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.4,
    marginBottom: 6,
  },
  boardTitle: {
    fontSize: 27,
    fontWeight: "800",
    letterSpacing: -0.6,
  },
  boardMeta: {
    fontSize: 13.5,
    fontWeight: "500",
    marginTop: 5,
    marginBottom: 16,
  },
  progressTrack: {
    height: 8,
    borderRadius: 999,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: 999,
  },
  errorBanner: {
    marginTop: 12,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  errorText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "600",
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 18,
    marginBottom: 2,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 11.5,
    fontWeight: "800",
    letterSpacing: 1.3,
  },
  sectionCount: {
    fontSize: 12.5,
    fontWeight: "500",
  },
  emptyBox: {
    paddingVertical: 48,
    alignItems: "center",
  },
  emptyCard: {
    borderRadius: 22,
    borderWidth: 1,
    paddingVertical: 36,
    paddingHorizontal: 24,
    alignItems: "center",
    gap: 8,
    marginTop: 6,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
    marginTop: 4,
  },
  emptySub: {
    fontSize: 13.5,
    textAlign: "center",
    lineHeight: 19,
  },
});
