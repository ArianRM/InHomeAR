import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../hooks/useTheme";
import { shadows } from "../../theme/shadows";

type ProjectSummaryCardProps = {
  title: string;
  value: number;
  color?: string;
};

export function ProjectSummaryCard({
  title,
  value,
  color,
}: ProjectSummaryCardProps) {
  const { colors } = useTheme();
  const accentColor = color ?? colors.primary;

  return (
    <View
      style={[
        styles.card,
        shadows.small,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <View style={[styles.dot, { backgroundColor: `${accentColor}20` }]}>
        <View style={[styles.dotInner, { backgroundColor: accentColor }]} />
      </View>
      <Text style={[styles.value, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.label, { color: colors.textSecondary }]}>{title}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    borderRadius: 16,
    padding: 18,
    borderWidth: 1,
    marginRight: 12,
  },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  dotInner: {
    width: 14,
    height: 14,
    borderRadius: 5,
  },
  value: {
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  label: {
    fontSize: 13,
    fontWeight: "500",
  },
});
