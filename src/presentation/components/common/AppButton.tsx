import {
  StyleProp,
  Pressable,
  StyleSheet,
  Text,
  ViewStyle,
  ActivityIndicator,
  View,
} from "react-native";
import { useTheme } from "../../hooks/useTheme";

type AppButtonProps = {
  title: string;
  onPress: () => void;
  disabled?: boolean;
  loading?: boolean;
  variant?: "primary" | "secondary" | "ghost" | "danger";
  style?: StyleProp<ViewStyle>;
};

export function AppButton({
  title,
  onPress,
  disabled = false,
  loading = false,
  variant = "primary",
  style,
}: AppButtonProps) {
  const { colors } = useTheme();

  const config = {
    primary: {
      bg: colors.primary,
      text: "#fff",
      border: colors.primary,
      ripple: "rgba(255,255,255,0.2)",
    },
    secondary: {
      bg: "transparent",
      text: colors.primary,
      border: colors.primary,
      ripple: `${colors.primary}15`,
    },
    ghost: {
      bg: "transparent",
      text: colors.textSecondary,
      border: colors.border,
      ripple: `${colors.text}10`,
    },
    danger: {
      bg: colors.error,
      text: "#fff",
      border: colors.error,
      ripple: "rgba(255,255,255,0.2)",
    },
  }[variant];

  const isDisabled = disabled || loading;

  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      android_ripple={{ color: config.ripple }}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: config.bg,
          borderColor: config.border,
          opacity: isDisabled ? 0.55 : 1,
          transform: [{ scale: pressed && !isDisabled ? 0.975 : 1 }],
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator
          size="small"
          color={variant === "primary" || variant === "danger" ? "#fff" : colors.primary}
        />
      ) : (
        <Text style={[styles.label, { color: config.text }]}>{title}</Text>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    height: 52,
    borderRadius: 12,
    borderWidth: 1.5,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  label: {
    fontSize: 15,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
});
