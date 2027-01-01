import { useAuth } from "@clerk/expo";
import { Redirect, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect } from "react";
import { ActivityIndicator, View } from "react-native";
import { useAppTheme } from "@/lib/theme";

WebBrowser.maybeCompleteAuthSession();

export default function SSOCallbackScreen() {
  const { isLoaded, isSignedIn } = useAuth();
  const params = useLocalSearchParams<{
    error?: string;
    error_description?: string;
  }>();
  const theme = useAppTheme();

  useEffect(() => {
    WebBrowser.maybeCompleteAuthSession();
  }, []);

  if (isLoaded && isSignedIn) {
    return <Redirect href="/(tabs)" />;
  }

  if (params.error || params.error_description) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: theme.background,
      }}
    >
      <ActivityIndicator size="large" color={theme.accent} />
    </View>
  );
}
