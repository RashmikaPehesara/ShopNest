import { useAuth } from "@clerk/expo";
import { Redirect } from "expo-router";
import { LoadingScreen } from "@/components/LoadingScreen";

export default function Index() {
  const { isLoaded, isSignedIn } = useAuth();

  if (!isLoaded) {
    return <LoadingScreen />;
  }

  return <Redirect href={isSignedIn ? "/(tabs)" : "/(auth)/sign-in"} />;
}
