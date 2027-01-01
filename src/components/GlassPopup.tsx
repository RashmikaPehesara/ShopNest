import { Ionicons } from "@expo/vector-icons";
import { GlassView, isLiquidGlassAvailable } from "expo-glass-effect";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import {
  Animated,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useAppTheme } from "@/lib/theme";

export type PopupVariant =
  | "info"
  | "success"
  | "warning"
  | "error"
  | "destructive";

export interface PopupButton {
  text: string;
  style?: "default" | "cancel" | "destructive";
  onPress?: () => void | Promise<void>;
}

export interface PopupOptions {
  title: string;
  message: string;
  variant?: PopupVariant;
  icon?: keyof typeof Ionicons.glyphMap;
  buttons?: PopupButton[];
  dismissible?: boolean;
}

interface GlassPopupContextValue {
  showPopup: (options: PopupOptions) => void;
  hidePopup: () => void;
}

const GlassPopupContext = createContext<GlassPopupContextValue | null>(null);

const LIQUID_GLASS_SUPPORTED =
  Platform.OS === "ios" && isLiquidGlassAvailable();

const VARIANT_ICONS: Record<PopupVariant, keyof typeof Ionicons.glyphMap> = {
  info: "information-circle",
  success: "checkmark-circle",
  warning: "alert-circle",
  error: "close-circle",
  destructive: "warning",
};

interface GlassPopupProps {
  visible: boolean;
  options: PopupOptions | null;
  onDismiss: () => void;
}

export function GlassPopup({ visible, options, onDismiss }: GlassPopupProps) {
  const theme = useAppTheme();
  const [rendered, setRendered] = useState(visible);
  const [opacity] = useState(() => new Animated.Value(0));
  const [scale] = useState(() => new Animated.Value(0.92));

  if (visible && options && !rendered) {
    setRendered(true);
  }

  useEffect(() => {
    if (visible && options) {
      opacity.setValue(0);
      scale.setValue(0.92);
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 180,
          useNativeDriver: true,
        }),
        Animated.spring(scale, {
          toValue: 1,
          damping: 20,
          stiffness: 260,
          mass: 0.85,
          useNativeDriver: true,
        }),
      ]).start();
    } else if (!visible && rendered) {
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
        Animated.timing(scale, {
          toValue: 0.94,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (finished) {
          setRendered(false);
        }
      });
    }
  }, [visible, options, rendered, opacity, scale]);

  if (!rendered || !options) {
    return null;
  }

  const variant: PopupVariant = options.variant ?? "info";
  const iconName = options.icon ?? VARIANT_ICONS[variant];
  const buttons: PopupButton[] =
    options.buttons && options.buttons.length > 0
      ? options.buttons
      : [{ text: "OK", style: "default" }];
  const dismissible = options.dismissible ?? true;

  const isDanger = variant === "destructive" || variant === "error";
  const isWarning = variant === "warning";

  const iconBg = isDanger
    ? theme.dangerBg
    : isWarning
      ? theme.isDark
        ? "rgba(245, 158, 11, 0.18)"
        : "rgba(245, 158, 11, 0.14)"
      : theme.iconBoxBg;

  const iconColor = isDanger
    ? theme.dangerIcon
    : isWarning
      ? theme.isDark
        ? "#FBBF24"
        : "#D97706"
      : theme.accent;

  const destructiveBtnBg = theme.isDark ? "#EF4444" : "#DC2626";

  const handleButtonPress = (btn: PopupButton) => {
    onDismiss();
    if (btn.onPress) {
      void btn.onPress();
    }
  };

  const cardInner = (
    <View style={styles.innerContent}>
      <View style={[styles.iconBadge, { backgroundColor: iconBg }]}>
        <Ionicons name={iconName} size={26} color={iconColor} />
      </View>

      <Text style={[styles.title, { color: theme.text }]}>
        {options.title}
      </Text>

      <Text style={[styles.message, { color: theme.textMuted }]}>
        {options.message}
      </Text>

      <View
        style={[
          styles.buttonGroup,
          buttons.length === 2 ? styles.buttonRow : styles.buttonStack,
        ]}
      >
        {buttons.map((btn, idx) => {
          const isCancel = btn.style === "cancel";
          const isDestructive = btn.style === "destructive";

          const bgColor = isCancel
            ? theme.isDark
              ? "rgba(255, 255, 255, 0.08)"
              : "rgba(13, 37, 24, 0.06)"
            : isDestructive
              ? destructiveBtnBg
              : theme.accent;

          const textColor = isCancel
            ? theme.text
            : isDestructive
              ? "#FFFFFF"
              : theme.accentText;

          return (
            <TouchableOpacity
              key={`${btn.text}-${idx}`}
              accessibilityRole="button"
              activeOpacity={0.82}
              onPress={() => handleButtonPress(btn)}
              style={[
                styles.button,
                buttons.length === 2 && styles.buttonHalf,
                {
                  backgroundColor: bgColor,
                  borderColor: isCancel
                    ? theme.isDark
                      ? "rgba(255, 255, 255, 0.14)"
                      : "rgba(13, 37, 24, 0.1)"
                    : "transparent",
                  borderWidth: isCancel ? 1 : 0,
                },
              ]}
            >
              <Text style={[styles.buttonText, { color: textColor }]}>
                {btn.text}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );

  const glassSurfaceStyle = [
    styles.card,
    {
      backgroundColor: LIQUID_GLASS_SUPPORTED
        ? "transparent"
        : theme.isDark
          ? "rgba(18, 38, 28, 0.94)"
          : "rgba(247, 253, 249, 0.94)",
      borderColor: theme.isDark
        ? "rgba(61, 232, 122, 0.24)"
        : "rgba(255, 255, 255, 0.88)",
    },
    Platform.OS === "ios"
      ? {
          shadowColor: "#062012",
          shadowOffset: { width: 0, height: 14 },
          shadowOpacity: theme.isDark ? 0.45 : 0.18,
          shadowRadius: 28,
        }
      : { elevation: 18 },
  ];

  return (
    <Modal
      transparent
      visible={rendered}
      animationType="none"
      statusBarTranslucent
      onRequestClose={() => {
        if (dismissible) onDismiss();
      }}
    >
      <View style={styles.root}>
        <Animated.View
          style={[
            styles.backdrop,
            {
              opacity,
              backgroundColor: theme.isDark
                ? "rgba(4, 12, 8, 0.64)"
                : "rgba(9, 28, 18, 0.42)",
            },
          ]}
        >
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={() => {
              if (dismissible) onDismiss();
            }}
          />
        </Animated.View>

        <Animated.View
          style={[
            styles.cardWrap,
            {
              opacity,
              transform: [{ scale }],
            },
          ]}
        >
          {LIQUID_GLASS_SUPPORTED ? (
            <GlassView
              glassEffectStyle="regular"
              colorScheme={theme.isDark ? "dark" : "light"}
              tintColor={
                theme.isDark
                  ? "rgba(18, 40, 29, 0.62)"
                  : "rgba(242, 252, 246, 0.72)"
              }
              style={glassSurfaceStyle}
            >
              {cardInner}
            </GlassView>
          ) : (
            <View style={glassSurfaceStyle}>
              <View
                pointerEvents="none"
                style={[
                  styles.glassSheen,
                  {
                    backgroundColor: theme.isDark
                      ? "rgba(61, 232, 122, 0.04)"
                      : "rgba(13, 138, 67, 0.03)",
                  },
                ]}
              />
              {cardInner}
            </View>
          )}
        </Animated.View>
      </View>
    </Modal>
  );
}

export function GlassPopupProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  const [options, setOptions] = useState<PopupOptions | null>(null);

  const showPopup = useCallback((nextOptions: PopupOptions) => {
    setOptions(nextOptions);
    setVisible(true);
  }, []);

  const hidePopup = useCallback(() => {
    setVisible(false);
  }, []);

  const value = useMemo(
    () => ({ showPopup, hidePopup }),
    [showPopup, hidePopup]
  );

  return (
    <GlassPopupContext.Provider value={value}>
      {children}
      <GlassPopup visible={visible} options={options} onDismiss={hidePopup} />
    </GlassPopupContext.Provider>
  );
}

export function useGlassPopup(): GlassPopupContextValue {
  const ctx = useContext(GlassPopupContext);
  if (!ctx) {
    throw new Error("useGlassPopup must be used within a GlassPopupProvider");
  }
  return ctx;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  backdrop: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  cardWrap: {
    width: "100%",
    maxWidth: 360,
  },
  card: {
    borderRadius: 26,
    borderWidth: 1.2,
    overflow: "hidden",
  },
  glassSheen: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  innerContent: {
    paddingHorizontal: 22,
    paddingTop: 24,
    paddingBottom: 20,
    alignItems: "center",
  },
  iconBadge: {
    width: 52,
    height: 52,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 18.5,
    fontWeight: "800",
    letterSpacing: -0.3,
    textAlign: "center",
    marginBottom: 8,
  },
  message: {
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 22,
  },
  buttonGroup: {
    width: "100%",
    gap: 10,
  },
  buttonRow: {
    flexDirection: "row",
  },
  buttonStack: {
    flexDirection: "column",
  },
  button: {
    height: 46,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
  },
  buttonHalf: {
    flex: 1,
  },
  buttonText: {
    fontSize: 14.5,
    fontWeight: "700",
  },
});
