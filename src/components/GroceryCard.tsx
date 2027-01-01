import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useAppTheme } from "@/lib/theme";
import type { GroceryItem } from "@/types/grocery";

interface GroceryCardProps {
  item: GroceryItem;
  onToggle: (item: GroceryItem) => void;
  onIncrement: (item: GroceryItem) => void;
  onDecrement: (item: GroceryItem) => void;
  onDelete: (item: GroceryItem) => void;
}

export const GroceryCard = memo(function GroceryCard({
  item,
  onToggle,
  onIncrement,
  onDecrement,
  onDelete,
}: GroceryCardProps) {
  const theme = useAppTheme();
  const isHigh = item.priority === "High";

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: theme.isDark
            ? "rgba(23, 43, 33, 0.88)"
            : theme.card,
          borderColor: theme.border,
          opacity: item.completed ? 0.72 : 1,
        },
        !theme.isDark &&
          (Platform.OS === "ios"
            ? {
                shadowColor: "#0E3B22",
                shadowOffset: { width: 0, height: 4 },
                shadowOpacity: 0.05,
                shadowRadius: 10,
              }
            : { elevation: 1 }),
      ]}
    >
      <View style={styles.topRow}>
        <View style={styles.leftGroup}>
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: item.completed }}
            accessibilityLabel={`Mark ${item.name} as ${item.completed ? "pending" : "completed"}`}
            hitSlop={8}
            onPress={() => onToggle(item)}
            style={[
              styles.checkbox,
              item.completed
                ? {
                    backgroundColor: theme.accent,
                    borderColor: theme.accent,
                  }
                : { borderColor: theme.checkboxBorder },
            ]}
          >
            {item.completed ? (
              <Ionicons name="checkmark" size={14} color={theme.accentText} />
            ) : null}
          </Pressable>

          <Text
            numberOfLines={1}
            style={[
              styles.name,
              {
                color: theme.text,
                textDecorationLine: item.completed ? "line-through" : "none",
              },
            ]}
          >
            {item.name}
          </Text>
        </View>

        <View style={styles.rightGroup}>
          <View
            style={[
              styles.priorityBadge,
              { backgroundColor: isHigh ? theme.highBg : theme.lowBg },
            ]}
          >
            <Text
              style={[
                styles.priorityText,
                { color: isHigh ? theme.highText : theme.lowText },
              ]}
            >
              {isHigh ? "HIGH" : "LOW"}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete ${item.name}`}
            hitSlop={6}
            onPress={() => onDelete(item)}
            style={[styles.deleteBtn, { backgroundColor: theme.dangerBg }]}
          >
            <Ionicons name="trash" size={16} color={theme.dangerIcon} />
          </Pressable>
        </View>
      </View>

      <View style={styles.detailsIndent}>
        <View style={[styles.categoryPill, { backgroundColor: theme.pillBg }]}>
          <Text style={[styles.categoryText, { color: theme.pillText }]}>
            {item.category}
          </Text>
        </View>

        <View style={styles.qtyRow}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Decrease quantity of ${item.name}`}
            disabled={item.quantity <= 1}
            onPress={() => onDecrement(item)}
            style={[
              styles.qtyBtn,
              {
                backgroundColor: theme.qtyBtnBg,
                borderColor: theme.qtyBtnBorder,
                opacity: item.quantity <= 1 ? 0.45 : 1,
              },
            ]}
          >
            <Ionicons name="remove" size={16} color={theme.textMuted} />
          </Pressable>

          <Text style={[styles.qtyValue, { color: theme.text }]}>
            {item.quantity}
          </Text>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Increase quantity of ${item.name}`}
            onPress={() => onIncrement(item)}
            style={[
              styles.qtyBtn,
              {
                backgroundColor: theme.qtyBtnBg,
                borderColor: theme.qtyBtnBorder,
              },
            ]}
          >
            <Ionicons name="add" size={16} color={theme.textMuted} />
          </Pressable>
        </View>
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  card: {
    borderRadius: 22,
    borderWidth: 1,
    paddingHorizontal: 15,
    paddingVertical: 14,
    marginBottom: 12,
  },
  topRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  leftGroup: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.8,
    alignItems: "center",
    justifyContent: "center",
  },
  name: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  rightGroup: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  priorityBadge: {
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  priorityText: {
    fontSize: 10,
    fontWeight: "800",
    letterSpacing: 0.7,
  },
  deleteBtn: {
    width: 34,
    height: 34,
    borderRadius: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  detailsIndent: {
    marginLeft: 36,
    marginTop: 8,
    gap: 10,
    alignItems: "flex-start",
  },
  categoryPill: {
    borderRadius: 999,
    paddingHorizontal: 11,
    paddingVertical: 4,
  },
  categoryText: {
    fontSize: 12,
    fontWeight: "600",
  },
  qtyRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  qtyValue: {
    minWidth: 20,
    textAlign: "center",
    fontSize: 15,
    fontWeight: "700",
  },
});
