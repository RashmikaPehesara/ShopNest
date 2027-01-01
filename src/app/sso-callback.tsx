import { useAuth } from "@clerk/expo";
import { Redirect, useLocalSearchParams } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect } from "react";
import { LoadingScreen } from "@/components/LoadingScreen";

WebBrowser.maybeCompleteAuthSession();

export default function SSOCallbackScreen() {
  const { isLoaded, isSignedIn } = useAuth();
  const params = useLocalSearchParams<{
    error?: string;
    error_description?: string;
  }>();

  useEffect(() => {
    WebBrowser.maybeCompleteAuthSession();
  }, []);

  if (isLoaded && isSignedIn) {
    return <Redirect href="/(tabs)" />;
  }

  if (params.error || params.error_description) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return <LoadingScreen />;
}
