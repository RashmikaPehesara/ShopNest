import { useAuth } from "@clerk/expo";
import { Redirect, Tabs } from "expo-router";
import { useEffect, useRef } from "react";
import { BottomNavigation } from "@/components/BottomNavigation";
import { LoadingScreen } from "@/components/LoadingScreen";
import { useAppTheme } from "@/lib/theme";
import { useGroceryStore } from "@/store/groceryStore";

export default function TabsLayout() {
  const { isLoaded, isSignedIn, getToken } = useAuth();
  const getTokenRef = useRef(getToken);

  useEffect(() => {
    getTokenRef.current = getToken;
  }, [getToken]);

  const fetchItems = useGroceryStore((s) => s.fetchItems);
  const reset = useGroceryStore((s) => s.reset);
  const theme = useAppTheme();

  useEffect(() => {
    if (isSignedIn) {
      void fetchItems(() => getTokenRef.current());
    } else if (isLoaded) {
      reset();
    }
  }, [isLoaded, isSignedIn, fetchItems, reset]);

  if (!isLoaded) {
    return <LoadingScreen />;
  }

  if (!isSignedIn) {
    return <Redirect href="/(auth)/sign-in" />;
  }

  return (
    <Tabs
      detachInactiveScreens={false}
      screenOptions={{
        headerShown: false,
        lazy: false,
        freezeOnBlur: false,
        sceneStyle: { backgroundColor: theme.background },
      }}
      tabBar={(props) => <BottomNavigation {...props} />}
    >
      <Tabs.Screen name="index" options={{ title: "List" }} />
      <Tabs.Screen name="planner" options={{ title: "Planner" }} />
      <Tabs.Screen name="insights" options={{ title: "Insights" }} />
    </Tabs>
  );
}
