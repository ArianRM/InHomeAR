import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../hooks/useTheme";

type ARFurnitureItemProps = {
  name: string;
  category: string;
};

export function ARFurnitureItem({ name, category }: ARFurnitureItemProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.item,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.name, { color: colors.text }]}>{name}</Text>
      <Text style={[styles.category, { color: colors.textSecondary }]}>
        {category}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  item: {
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    marginBottom: 12,
  },
  name: {
    fontWeight: "700",
    marginBottom: 4,
  },
  category: {
    fontSize: 13,
  },
});
