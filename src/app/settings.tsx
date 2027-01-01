import { useAuth, useUser } from "@clerk/expo";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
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

interface PendingPhoto {
  uri: string;
  dataUri: string;
}

export default function UserSettingsScreen() {
  const { signOut } = useAuth();
  const { user, isLoaded } = useUser();
  const router = useRouter();
  const theme = useAppTheme();
  const insets = useSafeAreaInsets();
  const { showPopup } = useGlassPopup();
  const reset = useGroceryStore((s) => s.reset);

  const [editedFirstName, setEditedFirstName] = useState<string | null>(null);
  const [editedLastName, setEditedLastName] = useState<string | null>(null);
  const [pendingPhoto, setPendingPhoto] = useState<PendingPhoto | null>(null);
  const [savingName, setSavingName] = useState(false);
  const [savingPhoto, setSavingPhoto] = useState(false);

  const firstName = editedFirstName ?? user?.firstName ?? "";
  const lastName = editedLastName ?? user?.lastName ?? "";

  const displayName =
    user?.fullName?.trim() ||
    user?.firstName?.trim() ||
    user?.username ||
    "Shopper";
  const email =
    user?.primaryEmailAddress?.emailAddress ??
    user?.emailAddresses?.[0]?.emailAddress ??
    "";
  const initial = displayName.charAt(0).toUpperCase() || "S";
  const hasRealAvatar = Boolean(
    pendingPhoto?.uri || (user?.hasImage && user?.imageUrl)
  );
  const avatarUri = pendingPhoto?.uri ?? user?.imageUrl ?? undefined;

  const trimmedFirst = firstName.trim();
  const trimmedLast = lastName.trim();
  const nameChanged =
    trimmedFirst !== (user?.firstName ?? "").trim() ||
    trimmedLast !== (user?.lastName ?? "").trim();

  const handlePickImage = async () => {
    try {
      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!permission.granted) {
        showPopup({
          title: "Permission Needed",
          message:
            "Please allow photo library access in your device settings to choose a profile picture.",
          variant: "warning",
        });
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.7,
        base64: true,
      });

      if (result.canceled || !result.assets?.[0]) {
        return;
      }

      const asset = result.assets[0];
      if (!asset.base64) {
        showPopup({
          title: "Image Unavailable",
          message: "Could not read the selected image. Please try another.",
          variant: "error",
        });
        return;
      }

      const mimeType = asset.mimeType || "image/jpeg";
      setPendingPhoto({
        uri: asset.uri,
        dataUri: `data:${mimeType};base64,${asset.base64}`,
      });
    } catch (err) {
      showPopup({
        title: "Gallery Error",
        message:
          err instanceof Error
            ? err.message
            : "Unable to open your photo library.",
        variant: "error",
      });
    }
  };

  const handleSavePhoto = async () => {
    if (!user || !pendingPhoto || savingPhoto) return;

    setSavingPhoto(true);
    try {
      await user.setProfileImage({ file: pendingPhoto.dataUri });
      await user.reload();
      setPendingPhoto(null);
      showPopup({
        title: "Profile Picture Updated",
        message: "Your new profile picture has been saved.",
        variant: "success",
      });
    } catch (err) {
      showPopup({
        title: "Could Not Update Photo",
        message:
          err instanceof Error
            ? err.message
            : "Failed to upload your profile picture. Please try again.",
        variant: "error",
      });
    } finally {
      setSavingPhoto(false);
    }
  };

  const handleSaveName = async () => {
    if (!user || savingName) return;

    if (!trimmedFirst) {
      showPopup({
        title: "First Name Required",
        message: "Please enter your first name.",
        variant: "warning",
      });
      return;
    }

    setSavingName(true);
    try {
      await user.update({
        firstName: trimmedFirst,
        lastName: trimmedLast,
      });
      await user.reload();
      setEditedFirstName(null);
      setEditedLastName(null);
      showPopup({
        title: "Profile Updated",
        message: "Your name has been updated across ShopNest.",
        variant: "success",
      });
    } catch (err) {
      showPopup({
        title: "Could Not Update Profile",
        message:
          err instanceof Error
            ? err.message
            : "Failed to save your name. Please try again.",
        variant: "error",
      });
    } finally {
      setSavingName(false);
    }
  };

  const handleSignOut = () => {
    showPopup({
      title: "Sign Out",
      message: "Are you sure you want to sign out?",
      variant: "destructive",
      icon: "log-out-outline",
      buttons: [
        { text: "Cancel", style: "cancel" },
        {
          text: "Sign Out",
          style: "destructive",
          onPress: async () => {
            await signOut();
            reset();
            router.replace("/(auth)/sign-in");
          },
        },
      ],
    });
  };

  if (!isLoaded) {
    return (
      <ScreenBackground>
        <View style={styles.loadingWrap}>
          <ActivityIndicator size="large" color={theme.accent} />
        </View>
      </ScreenBackground>
    );
  }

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
              paddingBottom: Math.max(insets.bottom, 16) + 28,
            },
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headerRow}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Go back"
              onPress={() => router.back()}
              style={[
                styles.backBtn,
                { backgroundColor: theme.card, borderColor: theme.border },
              ]}
            >
              <Ionicons name="arrow-back" size={20} color={theme.text} />
            </Pressable>
            <View style={{ flex: 1 }}>
              <Text style={[styles.headerEyebrow, { color: theme.textFaint }]}>
                ACCOUNT
              </Text>
              <Text style={[styles.headerTitle, { color: theme.text }]}>
                Profile Settings
              </Text>
            </View>
          </View>

          <View
            style={[
              styles.card,
              styles.profileHero,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Change profile picture"
              onPress={() => void handlePickImage()}
              style={styles.avatarWrap}
            >
              {hasRealAvatar && avatarUri ? (
                <Image
                  source={{ uri: avatarUri }}
                  style={styles.avatar}
                  contentFit="cover"
                />
              ) : (
                <View
                  style={[styles.avatar, { backgroundColor: theme.avatarBg }]}
                >
                  <Text style={styles.avatarInitial}>{initial}</Text>
                </View>
              )}
              <View
                style={[
                  styles.cameraBadge,
                  {
                    backgroundColor: theme.accent,
                    borderColor: theme.card,
                  },
                ]}
              >
                <Ionicons name="camera" size={14} color={theme.accentText} />
              </View>
            </Pressable>

            <Text style={[styles.heroName, { color: theme.text }]}>
              {displayName}
            </Text>
            {email ? (
              <Text style={[styles.heroEmail, { color: theme.textMuted }]}>
                {email}
              </Text>
            ) : null}

            {pendingPhoto ? (
              <View style={styles.photoPreviewActions}>
                <Text style={[styles.previewHint, { color: theme.accent }]}>
                  Previewing new photo
                </Text>
                <View style={styles.photoBtnRow}>
                  <TouchableOpacity
                    accessibilityRole="button"
                    activeOpacity={0.82}
                    disabled={savingPhoto}
                    onPress={() => setPendingPhoto(null)}
                    style={[
                      styles.photoActionBtn,
                      {
                        backgroundColor: theme.inputBg,
                        borderColor: theme.border,
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <Text
                      style={[styles.photoActionText, { color: theme.text }]}
                    >
                      Cancel
                    </Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    accessibilityRole="button"
                    activeOpacity={0.85}
                    disabled={savingPhoto}
                    onPress={() => void handleSavePhoto()}
                    style={[
                      styles.photoActionBtn,
                      {
                        backgroundColor: theme.accent,
                        opacity: savingPhoto ? 0.75 : 1,
                      },
                    ]}
                  >
                    {savingPhoto ? (
                      <ActivityIndicator
                        size="small"
                        color={theme.accentText}
                      />
                    ) : (
                      <Text
                        style={[
                          styles.photoActionText,
                          { color: theme.accentText },
                        ]}
                      >
                        Save Photo
                      </Text>
                    )}
                  </TouchableOpacity>
                </View>
              </View>
            ) : (
              <TouchableOpacity
                accessibilityRole="button"
                activeOpacity={0.82}
                onPress={() => void handlePickImage()}
                style={[
                  styles.changePhotoBtn,
                  {
                    backgroundColor: theme.pillBg,
                  },
                ]}
              >
                <Ionicons
                  name="image-outline"
                  size={16}
                  color={theme.pillText}
                />
                <Text
                  style={[styles.changePhotoText, { color: theme.pillText }]}
                >
                  Change Profile Picture
                </Text>
              </TouchableOpacity>
            )}
          </View>

          <View
            style={[
              styles.card,
              { backgroundColor: theme.card, borderColor: theme.border },
            ]}
          >
            <Text style={[styles.sectionTitle, { color: theme.textFaint }]}>
              PERSONAL DETAILS
            </Text>

            <Text style={[styles.label, { color: theme.text }]}>
              First name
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
              <Ionicons
                name="person-outline"
                size={17}
                color={theme.textFaint}
              />
              <TextInput
                value={firstName}
                onChangeText={setEditedFirstName}
                placeholder="First name"
                placeholderTextColor={theme.textFaint}
                style={[styles.input, { color: theme.text }]}
                autoCapitalize="words"
                returnKeyType="next"
              />
            </View>

            <Text style={[styles.label, { color: theme.text, marginTop: 14 }]}>
              Last name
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
              <Ionicons
                name="person-outline"
                size={17}
                color={theme.textFaint}
              />
              <TextInput
                value={lastName}
                onChangeText={setEditedLastName}
                placeholder="Last name"
                placeholderTextColor={theme.textFaint}
                style={[styles.input, { color: theme.text }]}
                autoCapitalize="words"
                returnKeyType="done"
              />
            </View>

            <Text style={[styles.label, { color: theme.text, marginTop: 14 }]}>
              Email address
            </Text>
            <View
              style={[
                styles.inputWrap,
                {
                  backgroundColor: theme.cardSoft,
                  borderColor: theme.border,
                },
              ]}
            >
              <Ionicons
                name="mail-outline"
                size={17}
                color={theme.textFaint}
              />
              <Text
                numberOfLines={1}
                style={[styles.readonlyEmail, { color: theme.textMuted }]}
              >
                {email || "No email linked"}
              </Text>
            </View>

            <TouchableOpacity
              accessibilityRole="button"
              activeOpacity={0.85}
              disabled={!nameChanged || savingName}
              onPress={() => void handleSaveName()}
              style={[
                styles.saveBtn,
                {
                  backgroundColor: theme.accent,
                  opacity: !nameChanged || savingName ? 0.55 : 1,
                },
              ]}
            >
              {savingName ? (
                <ActivityIndicator size="small" color={theme.accentText} />
              ) : (
                <>
                  <Ionicons
                    name="checkmark-circle"
                    size={18}
                    color={theme.accentText}
                  />
                  <Text style={[styles.saveText, { color: theme.accentText }]}>
                    Save Changes
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          <TouchableOpacity
            accessibilityRole="button"
            activeOpacity={0.85}
            onPress={handleSignOut}
            style={[
              styles.signOutCardBtn,
              {
                backgroundColor: theme.dangerBg,
                borderColor: theme.isDark
                  ? "rgba(239, 68, 68, 0.28)"
                  : "rgba(220, 38, 38, 0.18)",
              },
            ]}
          >
            <Ionicons
              name="log-out-outline"
              size={20}
              color={theme.dangerIcon}
            />
            <Text style={[styles.signOutText, { color: theme.dangerIcon }]}>
              Sign Out
            </Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenBackground>
  );
}

const styles = StyleSheet.create({
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  content: {
    paddingHorizontal: 16,
    gap: 14,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginBottom: 2,
  },
  backBtn: {
    width: 42,
    height: 42,
    borderRadius: 14,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerEyebrow: {
    fontSize: 10.5,
    fontWeight: "800",
    letterSpacing: 1.2,
  },
  headerTitle: {
    fontSize: 23,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  card: {
    borderRadius: 24,
    borderWidth: 1,
    padding: 18,
  },
  profileHero: {
    alignItems: "center",
    paddingVertical: 22,
  },
  avatarWrap: {
    position: "relative",
    marginBottom: 14,
  },
  avatar: {
    width: 92,
    height: 92,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: {
    color: "#FFFFFF",
    fontSize: 36,
    fontWeight: "800",
  },
  cameraBadge: {
    position: "absolute",
    right: -4,
    bottom: -4,
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2.5,
    alignItems: "center",
    justifyContent: "center",
  },
  heroName: {
    fontSize: 20,
    fontWeight: "800",
    letterSpacing: -0.3,
  },
  heroEmail: {
    fontSize: 13.5,
    marginTop: 3,
  },
  changePhotoBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    borderRadius: 999,
    paddingHorizontal: 16,
    paddingVertical: 9,
    marginTop: 14,
  },
  changePhotoText: {
    fontSize: 13.5,
    fontWeight: "700",
  },
  photoPreviewActions: {
    width: "100%",
    alignItems: "center",
    marginTop: 14,
    gap: 10,
  },
  previewHint: {
    fontSize: 12.5,
    fontWeight: "700",
  },
  photoBtnRow: {
    flexDirection: "row",
    width: "100%",
    gap: 10,
  },
  photoActionBtn: {
    flex: 1,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  photoActionText: {
    fontSize: 14,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 1.2,
    marginBottom: 14,
  },
  label: {
    fontSize: 13.5,
    fontWeight: "700",
    marginBottom: 7,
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
  input: {
    flex: 1,
    fontSize: 15,
    fontWeight: "500",
  },
  readonlyEmail: {
    flex: 1,
    fontSize: 14.5,
    fontWeight: "500",
  },
  saveBtn: {
    marginTop: 18,
    height: 50,
    borderRadius: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saveText: {
    fontSize: 15,
    fontWeight: "800",
  },
  signOutCardBtn: {
    height: 54,
    borderRadius: 18,
    borderWidth: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 2,
  },
  signOutText: {
    fontSize: 15,
    fontWeight: "800",
  },
});
