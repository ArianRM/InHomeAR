import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../hooks/useTheme";

type ARStatusPanelProps = {
  status: string;
};

export function ARStatusPanel({ status }: ARStatusPanelProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.panel,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Estado de visualización
      </Text>
      <Text style={[styles.status, { color: colors.text }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    borderRadius: 18,
    borderWidth: 1,
    padding: 14,
    marginBottom: 16,
  },
  subtitle: {
    fontSize: 13,
    marginBottom: 8,
  },
  status: {
    fontSize: 16,
    fontWeight: "700",
  },
});
