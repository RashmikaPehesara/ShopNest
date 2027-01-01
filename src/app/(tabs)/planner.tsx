import { useAuth } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useMemo, useRef, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGlassPopup } from "@/components/GlassPopup";
import { ScreenBackground } from "@/components/ScreenBackground";
import { useAppTheme } from "@/lib/theme";
import { useGroceryStore } from "@/store/groceryStore";
import {
  CATEGORIES,
  PRIORITIES,
  type GroceryCategory,
  type GroceryPriority,
} from "@/types/grocery";

const CATEGORY_ICONS: Record<GroceryCategory, keyof typeof Ionicons.glyphMap> = {
  Produce: "leaf",
  Dairy: "water",
  Bakery: "pizza",
  Pantry: "cube",
  Snacks: "fast-food",
};

export default function PlannerScreen() {
  const { getToken } = useAuth();
  const router = useRouter();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { showPopup } = useGlassPopup();

  const items = useGroceryStore((s) => s.items);
  const addItem = useGroceryStore((s) => s.addItem);

  const [name, setName] = useState("");
  const [quantityText, setQuantityText] = useState("");
  const [category, setCategory] = useState<GroceryCategory>("Produce");
  const [priority, setPriority] = useState<GroceryPriority>("Low");
  const [submitting, setSubmitting] = useState(false);
  const submittingRef = useRef(false);

  const { pendingCount, highPriorityCount, totalUnits } = useMemo(() => {
    let pending = 0;
    let high = 0;
    let units = 0;
    for (const item of items) {
      if (!item.completed) {
        pending++;
        if (item.priority === "High") high++;
        units += item.quantity;
      }
    }
    return { pendingCount: pending, highPriorityCount: high, totalUnits: units };
  }, [items]);

  const handleAddItem = async () => {
    if (submittingRef.current) return;

    const trimmedName = name.trim();
    if (!trimmedName) {
      showPopup({
        title: "Item Name Required",
        message: "Please enter an item name.",
        variant: "warning",
      });
      return;
    }

    const quantity = Number(quantityText.trim());
    if (!Number.isInteger(quantity) || quantity < 1 || quantity > 9999) {
      showPopup({
        title: "Add Quantity Number",
        message: "Please enter a valid quantity.",
        variant: "warning",
      });
      return;
    }

    submittingRef.current = true;
    setSubmitting(true);
    try {
      const created = await addItem(
        {
          name: trimmedName,
          quantity,
          category,
          priority,
        },
        getToken
      );

      if (created) {
        setName("");
        setQuantityText("1");
        setCategory("Produce");
        setPriority("Low");
        router.navigate("/(tabs)");
        showPopup({
          title: "Item Added",
          message: `"${trimmedName}" has been added to your grocery list.`,
          variant: "success",
        });
      } else {
        const storeError = useGroceryStore.getState().error;
        showPopup({
          title: "Could Not Add Item",
          message: storeError ?? "Please check your connection and try again.",
          variant: "error",
        });
      }
    } finally {
      submittingRef.current = false;
      setSubmitting(false);
    }
  };

  return (
    <ScreenBackground>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : "height"}
      >
        <ScrollView
          contentContainerStyle={[
            styles.content,
            {
              paddingTop: insets.top + 12,
              paddingBottom: Math.max(insets.bottom, 12) + 104,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={[
              styles.heroCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <View style={styles.heroTopRow}>
              <View style={{ flex: 1 }}>
                <Text style={[styles.eyebrow, { color: theme.textMuted }]}>
                  GROCERY PLANNER
                </Text>
                <Text style={[styles.heroTitle, { color: theme.text }]}>
                  Plan smarter, shop calmer.
                </Text>
              </View>

              <View
                style={[styles.sparkleBadge, { backgroundColor: theme.accent }]}
              >
                <Ionicons
                  name="color-wand"
                  size={20}
                  color={theme.accentText}
                />
              </View>
            </View>

            <Text style={[styles.heroSub, { color: theme.textMuted }]}>
              Organize your next grocery run with categories, quantities, and
              priority in one place.
            </Text>

            <View style={styles.statsRow}>
              <View
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.cardSoft,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text style={[styles.statLabel, { color: theme.textFaint }]}>
                  PENDING
                </Text>
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {pendingCount}
                </Text>
              </View>

              <View
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.cardSoft,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text style={[styles.statLabel, { color: theme.textFaint }]}>
                  HIGH PRIORITY
                </Text>
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {highPriorityCount}
                </Text>
              </View>

              <View
                style={[
                  styles.statCard,
                  {
                    backgroundColor: theme.cardSoft,
                    borderColor: theme.border,
                  },
                ]}
              >
                <Text style={[styles.statLabel, { color: theme.textFaint }]}>
                  UNITS
                </Text>
                <Text style={[styles.statValue, { color: theme.text }]}>
                  {totalUnits}
                </Text>
              </View>
            </View>
          </View>

          <View
            style={[
              styles.bannerWrap,
              {
                borderColor: theme.border,
                backgroundColor: theme.isDark ? "#10231B" : "#E9EEF0",
              },
            ]}
          >
            <Image
              source={
                theme.isDark
                  ? require("../../../assets/images/planner-groceries-dark.jpg")
                  : require("../../../assets/images/planner-groceries-light.jpg")
              }
              style={styles.bannerImage}
              contentFit="cover"
              contentPosition="bottom"
              transition={200}
            />
          </View>

          <View style={styles.sectionHeader}>
            <Text style={[styles.sectionTitle, { color: theme.text }]}>
              BUILD YOUR LIST
            </Text>
            <Text style={[styles.sectionSub, { color: theme.textMuted }]}>
              Add items with the right quantity, category, and urgency.
            </Text>
          </View>

          <View
            style={[
              styles.formCard,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.label, { color: theme.text }]}>Item name</Text>
            <View
              style={[
                styles.inputWrap,
                {
                  backgroundColor: theme.inputBg,
                  borderColor: theme.inputBorder,
                },
              ]}
            >
              <Ionicons name="bag" size={17} color={theme.textFaint} />
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Ex: Blueberries"
                placeholderTextColor={theme.textFaint}
                style={[styles.input, { color: theme.text }]}
                returnKeyType="next"
              />
            </View>

            <Text style={[styles.label, { color: theme.text, marginTop: 14 }]}>
              Quantity
            </Text>
            <View
              style={[
                styles.inputWrap,
                {
                  backgroundColor: theme.inputBg,
                  borderColor: theme.inputBorder,
                },
              ]}
            >
              <Text style={[styles.hashIcon, { color: theme.textFaint }]}>
                #
              </Text>
              <TextInput
                value={quantityText}
                onChangeText={(val) => setQuantityText(val.replace(/[^0-9]/g, ""))}
                placeholder="1"
                placeholderTextColor={theme.textFaint}
                keyboardType="number-pad"
                style={[styles.input, { color: theme.text }]}
                returnKeyType="done"
              />
            </View>

            <Text style={[styles.label, { color: theme.text, marginTop: 14 }]}>
              Category
            </Text>
            <View style={styles.chipWrap}>
              {CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <Pressable
                    key={cat}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setCategory(cat)}
                    style={[
                      styles.chip,
                      {
                        backgroundColor: active
                          ? theme.accent
                          : theme.inputBg,
                        borderColor: active
                          ? theme.accent
                          : theme.inputBorder,
                      },
                    ]}
                  >
                    <Ionicons
                      name={CATEGORY_ICONS[cat]}
                      size={14}
                      color={active ? theme.accentText : theme.textFaint}
                    />
                    <Text
                      style={[
                        styles.chipText,
                        { color: active ? theme.accentText : theme.text },
                      ]}
                    >
                      {cat}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <Text style={[styles.label, { color: theme.text, marginTop: 14 }]}>
              Priority
            </Text>
            <View style={styles.priorityRow}>
              {PRIORITIES.map((level) => {
                const active = priority === level;
                const isHigh = level === "High";
                const activeBg = isHigh ? theme.highBg : theme.accent;
                const activeText = isHigh ? theme.highText : theme.accentText;
                const activeBorder = isHigh ? theme.highText : theme.accent;

                return (
                  <Pressable
                    key={level}
                    accessibilityRole="button"
                    accessibilityState={{ selected: active }}
                    onPress={() => setPriority(level)}
                    style={[
                      styles.priorityBtn,
                      {
                        backgroundColor: active ? activeBg : theme.inputBg,
                        borderColor: active ? activeBorder : theme.inputBorder,
                      },
                    ]}
                  >
                    <Ionicons
                      name={isHigh ? "flame" : "leaf"}
                      size={15}
                      color={active ? activeText : theme.textFaint}
                    />
                    <Text
                      style={[
                        styles.priorityText,
                        { color: active ? activeText : theme.text },
                      ]}
                    >
                      {level}
                    </Text>
                  </Pressable>
                );
              })}
            </View>

            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.85}
              disabled={submitting}
              onPress={() => void handleAddItem()}
              style={[
                styles.submitBtn,
                {
                  backgroundColor: theme.accent,
                  opacity: submitting ? 0.7 : 1,
                },
              ]}
            >
              {submitting ? (
                <ActivityIndicator size="small" color={theme.accentText} />
              ) : (
                <>
                  <Ionicons
                    name="add-circle"
                    size={19}
                    color={theme.accentText}
                  />
                  <Text
                    style={[styles.submitText, { color: theme.accentText }]}
                  >
                    Add item
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  content: {
    paddingHorizontal: 16,
  },
  heroCard: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 18,
  },
  heroTopRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    gap: 12,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.3,
    marginBottom: 6,
  },
  heroTitle: {
    fontSize: 27,
    fontWeight: "800",
    lineHeight: 32,
    letterSpacing: -0.6,
  },
  sparkleBadge: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  heroSub: {
    fontSize: 13.5,
    lineHeight: 20,
    marginTop: 10,
    marginBottom: 16,
  },
  statsRow: {
    flexDirection: "row",
    gap: 10,
  },
  statCard: {
    flex: 1,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 11,
  },
  statLabel: {
    fontSize: 9.5,
    fontWeight: "800",
    letterSpacing: 0.7,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 20,
    fontWeight: "800",
  },
  bannerWrap: {
    width: "100%",
    height: 175,
    borderRadius: 24,
    borderWidth: 1,
    overflow: "hidden",
    marginTop: 14,
  },
  bannerImage: {
    width: "100%",
    height: "100%",
  },
  sectionHeader: {
    marginTop: 18,
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  sectionTitle: {
    fontSize: 12.5,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  sectionSub: {
    fontSize: 12.5,
    marginTop: 3,
  },
  formCard: {
    borderRadius: 26,
    borderWidth: 1,
    padding: 16,
  },
  label: {
    fontSize: 13.5,
    fontWeight: "700",
    marginBottom: 8,
  },
  inputWrap: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: 13,
    height: 48,
    gap: 10,
  },
  hashIcon: {
    fontSize: 18,
    fontWeight: "700",
    width: 17,
    textAlign: "center",
  },
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  chipWrap: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 13,
    paddingVertical: 8,
    gap: 6,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "700",
  },
  priorityRow: {
    flexDirection: "row",
    gap: 10,
  },
  priorityBtn: {
    flex: 1,
    height: 46,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
  },
  priorityText: {
    fontSize: 14,
    fontWeight: "700",
  },
  submitBtn: {
    marginTop: 18,
    height: 52,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  submitText: {
    fontSize: 15.5,
    fontWeight: "800",
  },
});
