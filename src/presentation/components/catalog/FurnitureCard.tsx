import { StyleSheet, Text, View, Pressable } from "react-native";
import { Furniture } from "../../../domain/entities/Furniture";
import { useTheme } from "../../hooks/useTheme";
import { shadows } from "../../theme/shadows";

type FurnitureCardProps = {
  item: Furniture;
  onAdd: () => void;
  onToggleFavorite: () => void;
  onViewInAR?: () => void;
};

export function FurnitureCard({
  item,
  onAdd,
  onToggleFavorite,
  onViewInAR,
}: FurnitureCardProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.card,
        shadows.small,
        { backgroundColor: colors.card, borderColor: colors.border },
      ]}
    >
      {/* Image placeholder */}
      <View style={[styles.imagePlaceholder, { backgroundColor: colors.primaryLight }]}>
        <Text style={[styles.imagePlaceholderText, { color: colors.primary }]}>
          {item.name.charAt(0)}
        </Text>
      </View>

      <View style={styles.body}>
        <View style={styles.topRow}>
          <View style={styles.nameRow}>
            <Text style={[styles.name, { color: colors.text }]}>{item.name}</Text>
            <View style={[styles.categoryBadge, { backgroundColor: colors.secondary }]}>
              <Text style={[styles.categoryText, { color: colors.textSecondary }]}>
                {item.category}
              </Text>
            </View>
          </View>
          <Pressable
            style={[styles.favoriteBtn, { backgroundColor: colors.errorLight }]}
            onPress={onToggleFavorite}
            android_ripple={{ color: `${colors.error}20` }}
          >
            <Text style={[styles.favoriteIcon, { color: colors.error }]}>♥</Text>
          </Pressable>
        </View>

        <Text style={[styles.dimensions, { color: colors.textSecondary }]}>
          {item.width}m × {item.height}m × {item.length}m
        </Text>
        <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
          {item.description}
        </Text>

        {onViewInAR && (
          <Pressable
            onPress={onViewInAR}
            android_ripple={{ color: "rgba(255,255,255,0.2)" }}
            style={({ pressed }) => [
              styles.addBtn,
              {
                backgroundColor: colors.primary,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}
          >
            <Text style={styles.addBtnText}>Ver en AR</Text>
          </Pressable>
        )}
        {!onViewInAR && (
          <Pressable
            onPress={onAdd}
            android_ripple={{ color: "rgba(255,255,255,0.2)" }}
            style={({ pressed }) => [
              styles.addBtn,
              {
                backgroundColor: colors.primary,
                transform: [{ scale: pressed ? 0.97 : 1 }],
              },
            ]}
          >
            <Text style={styles.addBtnText}>+ Agregar al proyecto</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    marginBottom: 14,
    borderWidth: 1,
    overflow: "hidden",
  },
  imagePlaceholder: {
    height: 80,
    alignItems: "center",
    justifyContent: "center",
  },
  imagePlaceholderText: {
    fontSize: 32,
    fontWeight: "700",
  },
  body: {
    padding: 16,
  },
  topRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 8,
  },
  nameRow: {
    flex: 1,
    marginRight: 10,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 6,
    letterSpacing: -0.2,
  },
  categoryBadge: {
    alignSelf: "flex-start",
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  categoryText: {
    fontSize: 11,
    fontWeight: "600",
  },
  favoriteBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  favoriteIcon: {
    fontSize: 16,
    fontWeight: "700",
  },
  dimensions: {
    fontSize: 12,
    fontWeight: "500",
    marginBottom: 6,
    letterSpacing: 0.2,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 14,
  },
  addBtn: {
    borderRadius: 10,
    paddingVertical: 11,
    alignItems: "center",
  },
  addBtnText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 14,
    letterSpacing: 0.2,
  },
});
