import { StyleSheet, View } from "react-native";
import { useAppTheme } from "@/lib/theme";

export function ScreenBackground({ children }: { children: React.ReactNode }) {
  const theme = useAppTheme();

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <View
        pointerEvents="none"
        style={[
          styles.blobTopLeft,
          { backgroundColor: theme.blob, opacity: theme.isDark ? 0.55 : 0.75 },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.blobUpperRight,
          { backgroundColor: theme.blob, opacity: theme.isDark ? 0.45 : 0.6 },
        ]}
      />
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: "hidden",
  },
  blobTopLeft: {
    position: "absolute",
    top: -60,
    left: -70,
    width: 210,
    height: 210,
    borderRadius: 105,
  },
  blobUpperRight: {
    position: "absolute",
    top: 120,
    right: -80,
    width: 220,
    height: 220,
    borderRadius: 110,
  },
});
