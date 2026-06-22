import { useState } from "react";
import {
  TextInput,
  TextInputProps,
  StyleSheet,
  View,
  Text,
} from "react-native";
import { useTheme } from "../../hooks/useTheme";

type AppInputProps = TextInputProps & {
  label?: string;
  error?: string | null;
  hint?: string;
};

export function AppInput({ label, error, hint, style, ...props }: AppInputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  const borderColor = error
    ? colors.error
    : focused
      ? colors.primary
      : colors.border;

  const borderWidth = focused || error ? 2 : 1;

  return (
    <View style={styles.wrapper}>
      {label ? (
        <Text style={[styles.label, { color: focused ? colors.primary : colors.textSecondary }]}>
          {label}
        </Text>
      ) : null}
      <TextInput
        style={[
          styles.input,
          props.multiline && styles.inputMultiline,
          {
            backgroundColor: colors.surface,
            borderColor,
            borderWidth,
            color: colors.text,
          },
          style,
        ]}
        placeholderTextColor={colors.disabled}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...props}
      />
      {error ? (
        <View style={styles.feedbackRow}>
          <Text style={[styles.feedbackText, { color: colors.error }]}>{error}</Text>
        </View>
      ) : hint ? (
        <View style={styles.feedbackRow}>
          <Text style={[styles.feedbackText, { color: colors.textSecondary }]}>{hint}</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: "100%",
    marginBottom: 16,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginBottom: 6,
    letterSpacing: 0.1,
  },
  input: {
    height: 48,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 15,
  },
  inputMultiline: {
    height: 110,
    paddingTop: 14,
    paddingBottom: 14,
    textAlignVertical: "top",
  },
  feedbackRow: {
    marginTop: 5,
  },
  feedbackText: {
    fontSize: 12,
    fontWeight: "500",
  },
});
