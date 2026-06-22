import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../hooks/useTheme";

type StatusBadgeProps = {
  label: string;
  status?: "Pendiente" | "En progreso" | "Finalizado";
};

export function StatusBadge({ label, status }: StatusBadgeProps) {
  const { colors } = useTheme();

  const config =
    status === "Finalizado"
      ? { bg: colors.successLight, text: colors.success }
      : status === "Pendiente"
        ? { bg: colors.warningLight, text: colors.warning }
        : { bg: colors.primaryLight, text: colors.primary };

  return (
    <View style={[styles.badge, { backgroundColor: config.bg }]}>
      <Text style={[styles.label, { color: config.text }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
    alignSelf: "flex-start",
  },
  label: {
    fontSize: 12,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
});
