import { PropsWithChildren } from "react";
import { StyleSheet, View, ViewStyle } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { shadows } from "../../theme/shadows";

type AppCardProps = {
  style?: ViewStyle;
};

export function AppCard({ children, style }: PropsWithChildren<AppCardProps>) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        shadows.medium,
        { backgroundColor: colors.card, borderColor: colors.border },
        style,
      ]}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    borderWidth: 1,
  },
});
