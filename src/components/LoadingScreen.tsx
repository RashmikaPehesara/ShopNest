import { StatusBar } from "expo-status-bar";
import { Image, StyleSheet, View } from "react-native";

export const SHOPNEST_BRAND_GREEN = "#01742F";

export function LoadingScreen() {
  return (
    <View style={styles.container}>
      <StatusBar style="light" />

      <Image
        source={require("../../assets/images/shopnest-walking.gif")}
        style={styles.animation}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: SHOPNEST_BRAND_GREEN,
    alignItems: "center",
    justifyContent: "center",
  },
  animation: {
    width: 260,
    height: 260,
  },
});