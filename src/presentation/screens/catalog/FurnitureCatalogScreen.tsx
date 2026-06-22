import React, { useState, useMemo } from "react";
import { View, StyleSheet, Text, FlatList } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useFurniture } from "../../hooks/useFurniture";
import { useTheme } from "../../hooks/useTheme";
import { FurnitureCard } from "../../components/catalog/FurnitureCard";
import { CategoryFilter } from "../../components/catalog/CategoryFilter";
import { AppInput } from "../../components/common/AppInput";
import { furnitureCategories } from "../../../shared/constants/furnitureCategories";
import { ROUTES } from "../../../app/navigation/routes";
import { MainStackParamList } from "../../../app/navigation/MainNavigator";

type NavProp = NativeStackNavigationProp<MainStackParamList>;

export function FurnitureCatalogScreen() {
  const navigation = useNavigation<NavProp>();
  const { items, refresh } = useFurniture();
  const { colors } = useTheme();
  const [selectedCategory, setSelectedCategory] = useState("Todos");
  const [search, setSearch] = useState("");

  const filteredItems = useMemo(() => {
    let result = items;
    if (selectedCategory !== "Todos") {
      result = result.filter((item) => item.category === selectedCategory);
    }
    if (search.trim()) {
      const q = search.toLowerCase();
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(q) ||
          item.description.toLowerCase().includes(q),
      );
    }
    return result;
  }, [items, selectedCategory, search]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>Catálogo</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          {filteredItems.length}{" "}
          {filteredItems.length === 1 ? "mueble" : "muebles"}
        </Text>
      </View>

      <AppInput
        value={search}
        onChangeText={setSearch}
        placeholder="Buscar muebles..."
      />

      <CategoryFilter
        categories={["Todos", ...furnitureCategories]}
        selected={selectedCategory}
        onSelect={setSelectedCategory}
      />

      <FlatList
        data={filteredItems}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <FurnitureCard
            item={item}
            onAdd={() => {
              if (item.modelUrl) {
                navigation.navigate(ROUTES.AR_PLACEHOLDER, {
                  glbDownloadUrl: item.modelUrl,
                  name: item.name,
                });
              }
            }}
            onViewInAR={
              item.modelUrl
                ? () =>
                    navigation.navigate(ROUTES.AR_PLACEHOLDER, {
                      glbDownloadUrl: item.modelUrl!,
                      name: item.name,
                    })
                : undefined
            }
            onToggleFavorite={() => {}}
          />
        )}
        contentContainerStyle={styles.listContent}
        onRefresh={refresh}
        refreshing={false}
        ListEmptyComponent={() => (
          <View
            style={[
              styles.emptyBox,
              {
                borderColor: colors.border,
                backgroundColor: colors.secondary,
              },
            ]}
          >
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Sin resultados
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Intenta con otra categoría o búsqueda.
            </Text>
          </View>
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 20,
  },
  header: {
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "500",
  },
  listContent: {
    paddingBottom: 24,
    paddingTop: 4,
  },
  emptyBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 32,
    alignItems: "center",
    marginTop: 16,
    gap: 8,
  },
  emptyTitle: {
    fontSize: 17,
    fontWeight: "700",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
  },
});
