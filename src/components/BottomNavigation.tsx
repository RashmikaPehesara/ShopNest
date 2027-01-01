import { Ionicons } from "@expo/vector-icons";
import { memo } from "react";
import { Platform, Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useAppTheme } from "@/lib/theme";

interface TabRoute {
  key: string;
  name: string;
  params?: object;
}

interface BottomNavigationProps {
  state: {
    index: number;
    routes: TabRoute[];
  };
  emitter: {
    emit: (options: {
      type: "tabPress";
      target: string;
      canPreventDefault: true;
    }) => { defaultPrevented: boolean };
  };
  navigateToTab: (routeKey: string) => void;
  insets?: {
    bottom: number;
  };
}

const TAB_CONFIG: Record<
  string,
  {
    label: string;
    activeIcon: keyof typeof Ionicons.glyphMap;
    inactiveIcon: keyof typeof Ionicons.glyphMap;
  }
> = {
  index: {
    label: "List",
    activeIcon: "clipboard",
    inactiveIcon: "clipboard-outline",
  },
  planner: {
    label: "Planner",
    activeIcon: "add-circle",
    inactiveIcon: "add-circle-outline",
  },
  insights: {
    label: "Insights",
    activeIcon: "stats-chart",
    inactiveIcon: "stats-chart-outline",
  },
};

export const BottomNavigation = memo(function BottomNavigation({
  state,
  emitter,
  navigateToTab,
  insets: tabInsets,
}: BottomNavigationProps) {
  const theme = useAppTheme();
  const safeInsets = useSafeAreaInsets();
  const bottomOffset = Math.max(tabInsets?.bottom ?? safeInsets.bottom, 12);

  return (
    <View
      pointerEvents="box-none"
      style={[styles.wrapper, { bottom: bottomOffset }]}
    >
      <View
        style={[
          styles.bar,
          {
            backgroundColor: theme.isDark
              ? "rgba(21, 41, 31, 0.96)"
              : "rgba(255, 255, 255, 0.96)",
            borderColor: theme.navBorder,
          },
          Platform.OS === "ios"
            ? {
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 8 },
                shadowOpacity: theme.isDark ? 0.4 : 0.12,
                shadowRadius: 16,
              }
            : { elevation: 10 },
        ]}
      >
        {state.routes.map((route, index) => {
          const config = TAB_CONFIG[route.name];
          if (!config) return null;

          const isFocused = state.index === index;

          const onPress = () => {
            const event = emitter.emit({
              type: "tabPress",
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigateToTab(route.key);
            }
          };

          const tint = isFocused ? theme.navActiveTint : theme.navInactiveTint;

          return (
            <Pressable
              key={route.key}
              accessibilityRole="button"
              accessibilityState={isFocused ? { selected: true } : {}}
              onPress={onPress}
              style={[
                styles.tabItem,
                isFocused && { backgroundColor: theme.navActivePill },
              ]}
            >
              <Ionicons
                name={isFocused ? config.activeIcon : config.inactiveIcon}
                size={21}
                color={tint}
              />
              <Text
                style={[
                  styles.label,
                  { color: tint, fontWeight: isFocused ? "700" : "500" },
                ]}
              >
                {config.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: 0,
    right: 0,
    alignItems: "center",
    paddingHorizontal: 38,
  },
  bar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    maxWidth: 320,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 5,
  },
  tabItem: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 7,
    borderRadius: 999,
    gap: 2,
  },
  label: {
    fontSize: 11,
  },
});
