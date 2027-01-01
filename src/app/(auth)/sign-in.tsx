import { useAuth, useSSO } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import * as AuthSession from "expo-auth-session";
import Constants, { ExecutionEnvironment } from "expo-constants";
import { Image } from "expo-image";
import * as Linking from "expo-linking";
import { Redirect, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useGlassPopup } from "@/components/GlassPopup";
import { useAppTheme } from "@/lib/theme";

WebBrowser.maybeCompleteAuthSession();

type Provider = "oauth_google" | "oauth_github" | "oauth_apple";

export default function SignInScreen() {
  const { isLoaded, isSignedIn } = useAuth();
  const { startSSOFlow } = useSSO();
  const router = useRouter();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { showPopup } = useGlassPopup();
  const [loadingProvider, setLoadingProvider] = useState<Provider | null>(null);
  const [completingAuth, setCompletingAuth] = useState(false);
  const authInFlightRef = useRef(false);

  if (isLoaded && isSignedIn) {
    return <Redirect href="/(tabs)" />;
  }

  if (completingAuth) {
    return (
      <View
        style={[
          styles.completingContainer,
          { backgroundColor: theme.background },
        ]}
      >
        <ActivityIndicator size="large" color={theme.accent} />
      </View>
    );
  }

  const handleOAuth = async (strategy: Provider, label: string) => {
    if (authInFlightRef.current || loadingProvider) return;
    authInFlightRef.current = true;
    setLoadingProvider(strategy);

    try {
      const isExpoGo =
        Constants.executionEnvironment === ExecutionEnvironment.StoreClient;
      const redirectUrl = AuthSession.makeRedirectUri({
        ...(isExpoGo ? {} : { scheme: "shopnest" }),
        path: "sso-callback",
      });

      if (__DEV__) {
        console.log("[Auth] Starting SSO:", { strategy, isExpoGo, redirectUrl });
      }

      const { createdSessionId, setActive, signIn, signUp, authSessionResult } =
        await startSSOFlow({
          strategy,
          redirectUrl,
          authSessionOptions: {
            showInRecents: true,
          },
        });

      if (__DEV__) {
        console.log("[Auth] SSO result:", {
          type: authSessionResult?.type,
          hasSession: Boolean(createdSessionId),
          signInStatus: signIn?.status,
          signUpStatus: signUp?.status,
        });
      }

      if (createdSessionId && setActive) {
        setCompletingAuth(true);
        await setActive({ session: createdSessionId });
        router.replace("/(tabs)");
        return;
      }

      if (
        authSessionResult?.type === "cancel" ||
        authSessionResult?.type === "dismiss"
      ) {
        return;
      }

      if (signIn?.status === "needs_second_factor") {
        showPopup({
          title: "Additional Verification Required",
          message: "Please complete second-factor verification for your account.",
          variant: "warning",
        });
      } else if (signUp?.status === "missing_requirements") {
        showPopup({
          title: "Account Setup Incomplete",
          message: "Your provider did not share all required account details.",
          variant: "warning",
        });
      } else if (authSessionResult?.type === "success") {
        showPopup({
          title: "Sign-In Incomplete",
          message: `Returned from ${label}, but no session was created. Make sure "${redirectUrl}" is allowed in your Clerk Dashboard redirect URLs.`,
          variant: "warning",
        });
      }
    } catch (err) {
      setCompletingAuth(false);
      const message =
        err instanceof Error
          ? err.message
          : `Unable to sign in with ${label}. Please try again.`;
      showPopup({
        title: "Sign-In Error",
        message,
        variant: "error",
      });
    } finally {
      authInFlightRef.current = false;
      setLoadingProvider(null);
    }
  };

  const openLegal = (type: "terms" | "privacy") => {
    const url =
      type === "terms"
        ? "https://clerk.com/legal/terms"
        : "https://clerk.com/legal/privacy";
    void Linking.openURL(url);
  };

  return (
    <View style={[styles.root, { backgroundColor: theme.authHeroBg }]}>
      <View
        pointerEvents="none"
        style={[
          styles.heroBlobLeft,
          {
            backgroundColor: theme.isDark
              ? "rgba(42, 82, 62, 0.35)"
              : "rgba(255, 255, 255, 0.08)",
          },
        ]}
      />
      <View
        pointerEvents="none"
        style={[
          styles.heroBlobRight,
          {
            backgroundColor: theme.isDark
              ? "rgba(42, 82, 62, 0.28)"
              : "rgba(255, 255, 255, 0.07)",
          },
        ]}
      />

      <View style={[styles.topSection, { paddingTop: insets.top + 18 }]}>
        <Text style={styles.brandTitle}>ShopNest</Text>
        <Text
          style={[
            styles.brandSubtitle,
            { color: theme.isDark ? "#C4D6CC" : "#DCF7E6" },
          ]}
        >
          Plan smarter. Shop happier.
        </Text>

        <View
          style={[
            styles.heroCard,
            {
              backgroundColor: theme.authImageBg,
              borderColor: theme.isDark
                ? "rgba(255,255,255,0.12)"
                : "rgba(255,255,255,0.22)",
            },
          ]}
        >
          <Image
            source={
              theme.isDark
                ? require("../../../assets/images/auth-groceries.jpg")
                : require("../../../assets/images/auth-groceries-light.jpg")
            }
            style={styles.heroImage}
            contentFit="cover"
            transition={200}
          />
        </View>
      </View>

      <View
        style={[
          styles.sheet,
          {
            backgroundColor: theme.authSheetBg,
            paddingBottom: Math.max(insets.bottom, 18) + 8,
          },
        ]}
      >
        <View
          style={[
            styles.welcomePill,
            { backgroundColor: theme.welcomePillBg },
          ]}
        >
          <Text
            style={[styles.welcomeText, { color: theme.welcomePillText }]}
          >
            WELCOME BACK
          </Text>
        </View>

        <Text style={[styles.description, { color: theme.textMuted }]}>
          Choose a social provider and jump right into your personalized grocery
          experience.
        </Text>

        <View style={styles.buttons}>
          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.82}
            disabled={loadingProvider !== null}
            onPress={() => handleOAuth("oauth_google", "Google")}
            style={[
              styles.providerBtn,
              {
                backgroundColor: theme.providerBtnBg,
                borderColor: theme.providerBtnBorder,
              },
            ]}
          >
            <View style={styles.providerLeft}>
              <View style={styles.iconCircle}>
                <Ionicons name="logo-google" size={18} color="#4285F4" />
              </View>
              <Text
                style={[styles.providerLabel, { color: theme.providerBtnText }]}
              >
                Continue with Google
              </Text>
            </View>
            {loadingProvider === "oauth_google" ? (
              <ActivityIndicator size="small" color={theme.accent} />
            ) : (
              <Ionicons
                name="chevron-forward"
                size={18}
                color={theme.textFaint}
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.82}
            disabled={loadingProvider !== null}
            onPress={() => handleOAuth("oauth_github", "GitHub")}
            style={[
              styles.providerBtn,
              {
                backgroundColor: theme.providerBtnBg,
                borderColor: theme.providerBtnBorder,
              },
            ]}
          >
            <View style={styles.providerLeft}>
              <View style={styles.iconCircle}>
                <Ionicons name="logo-github" size={20} color="#111827" />
              </View>
              <Text
                style={[styles.providerLabel, { color: theme.providerBtnText }]}
              >
                Continue with GitHub
              </Text>
            </View>
            {loadingProvider === "oauth_github" ? (
              <ActivityIndicator size="small" color={theme.accent} />
            ) : (
              <Ionicons
                name="chevron-forward"
                size={18}
                color={theme.textFaint}
              />
            )}
          </TouchableOpacity>

          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.82}
            disabled={loadingProvider !== null}
            onPress={() => handleOAuth("oauth_apple", "Apple")}
            style={[
              styles.providerBtn,
              {
                backgroundColor: theme.providerBtnBg,
                borderColor: theme.providerBtnBorder,
              },
            ]}
          >
            <View style={styles.providerLeft}>
              <View style={styles.iconCircle}>
                <Ionicons name="logo-apple" size={20} color="#0F172A" />
              </View>
              <Text
                style={[styles.providerLabel, { color: theme.providerBtnText }]}
              >
                Continue with Apple
              </Text>
            </View>
            {loadingProvider === "oauth_apple" ? (
              <ActivityIndicator size="small" color={theme.accent} />
            ) : (
              <Ionicons
                name="chevron-forward"
                size={18}
                color={theme.textFaint}
              />
            )}
          </TouchableOpacity>
        </View>

        <Text style={[styles.termsText, { color: theme.textFaint }]}>
          By continuing, you agree to our{" "}
          <Text
            style={[styles.termsLink, { color: theme.textMuted }]}
            onPress={() => openLegal("terms")}
          >
            Terms
          </Text>{" "}
          and{" "}
          <Text
            style={[styles.termsLink, { color: theme.textMuted }]}
            onPress={() => openLegal("privacy")}
          >
            Privacy Policy
          </Text>
          .
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  completingContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  root: {
    flex: 1,
    justifyContent: "space-between",
  },
  heroBlobLeft: {
    position: "absolute",
    top: -40,
    left: -50,
    width: 190,
    height: 190,
    borderRadius: 95,
  },
  heroBlobRight: {
    position: "absolute",
    top: 110,
    right: -70,
    width: 210,
    height: 210,
    borderRadius: 105,
  },
  topSection: {
    flex: 1,
    alignItems: "center",
    paddingHorizontal: 18,
    paddingBottom: 18,
  },
  brandTitle: {
    fontFamily: Platform.select({
      ios: "Courier-Bold",
      android: "monospace",
      default: "monospace",
    }),
    fontSize: 34,
    fontWeight: "900",
    color: "#FFFFFF",
    letterSpacing: 3.5,
  },
  brandSubtitle: {
    fontSize: 13.5,
    fontWeight: "500",
    marginTop: 4,
    marginBottom: 20,
  },
  heroCard: {
    width: "100%",
    flex: 1,
    maxHeight: 330,
    borderRadius: 28,
    borderWidth: 1,
    overflow: "hidden",
  },
  heroImage: {
    width: "100%",
    height: "100%",
  },
  sheet: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 20,
    paddingTop: 22,
    alignItems: "center",
  },
  welcomePill: {
    borderRadius: 999,
    paddingHorizontal: 14,
    paddingVertical: 5,
    marginBottom: 12,
  },
  welcomeText: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  description: {
    fontSize: 13.5,
    lineHeight: 20,
    textAlign: "center",
    maxWidth: 310,
    marginBottom: 20,
  },
  buttons: {
    width: "100%",
    gap: 11,
  },
  providerBtn: {
    width: "100%",
    height: 54,
    borderRadius: 16,
    borderWidth: 1,
    paddingHorizontal: 14,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  providerLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  iconCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
  },
  providerLabel: {
    fontSize: 15,
    fontWeight: "700",
  },
  termsText: {
    fontSize: 11.5,
    textAlign: "center",
    marginTop: 18,
  },
  termsLink: {
    fontWeight: "600",
  },
});
