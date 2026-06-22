import { ActivityIndicator, StyleSheet, View } from "react-native";
import { useTheme } from "../../hooks/useTheme";

export function LoadingOverlay() {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.overlay,
        { backgroundColor: colors.background + "D9" },
      ]}
    >
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 10,
  },
});
