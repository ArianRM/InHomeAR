import React, { useMemo, useState } from "react";
import {
  View,
  Modal,
  StyleSheet,
  Text,
  Image,
  TouchableOpacity,
  FlatList,
  TextInput,
  TouchableWithoutFeedback,
} from "react-native";
// @ts-ignore — bundler moduleResolution picks src/index.tsx via react-native field; runtime works fine
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useTheme } from "../../hooks/useTheme";

type Item = { id: string; name: string; image?: any; category?: string };

type ARSelectorModalProps = {
  visible: boolean;
  items: Item[];
  onClose: () => void;
  onSelect: (item: Item) => void;
};

export function ARSelectorModal({
  visible,
  items,
  onClose,
  onSelect,
}: ARSelectorModalProps) {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (!query.trim()) return items;
    const q = query.toLowerCase();
    return items.filter(
      (it) =>
        it.name.toLowerCase().includes(q) ||
        (it.category ?? "").toLowerCase().includes(q),
    );
  }, [items, query]);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
      statusBarTranslucent
    >
      {/* Dimmed backdrop */}
      <TouchableWithoutFeedback onPress={onClose}>
        <View style={styles.backdrop} />
      </TouchableWithoutFeedback>

      {/* Bottom sheet card */}
      <View
        style={[
          styles.sheet,
          {
            backgroundColor: colors.card,
            paddingBottom: insets.bottom + 12,
          },
        ]}
      >
        {/* Handle bar */}
        <View style={[styles.handle, { backgroundColor: colors.border }]} />

        {/* Header */}
        <View style={styles.header}>
          <Text style={[styles.title, { color: colors.text }]}>
            Seleccionar mueble
          </Text>
          <TouchableOpacity style={styles.closeBtn} onPress={onClose}>
            <Text style={[styles.closeBtnText, { color: colors.textSecondary }]}>
              ✕
            </Text>
          </TouchableOpacity>
        </View>

        {/* Search */}
        <View
          style={[
            styles.searchBox,
            {
              backgroundColor: colors.secondary,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.searchIcon, { color: colors.textSecondary }]}>
            🔍
          </Text>
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Buscar muebles..."
            placeholderTextColor={colors.textSecondary}
            style={[styles.searchInput, { color: colors.text }]}
            returnKeyType="search"
            autoCorrect={false}
          />
          {query.length > 0 && (
            <TouchableOpacity onPress={() => setQuery("")}>
              <Text style={[styles.clearSearch, { color: colors.textSecondary }]}>
                ✕
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Horizontal furniture list */}
        {filtered.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Sin resultados para "{query}"
            </Text>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(it) => it.id}
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.list}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity
                style={[
                  styles.card,
                  {
                    backgroundColor: colors.surface,
                    borderColor: colors.border,
                  },
                ]}
                onPress={() => {
                  setQuery("");
                  onSelect(item);
                }}
                activeOpacity={0.75}
              >
                {/* Thumbnail or letter initial */}
                <View
                  style={[
                    styles.imagePlaceholder,
                    { backgroundColor: colors.primaryLight },
                  ]}
                >
                  {item.image ? (
                    <Image
                      source={item.image}
                      style={styles.thumbImage}
                      resizeMode="contain"
                    />
                  ) : (
                    <Text style={[styles.initial, { color: colors.primary }]}>
                      {item.name.charAt(0).toUpperCase()}
                    </Text>
                  )}
                </View>
                <Text
                  style={[styles.itemName, { color: colors.text }]}
                  numberOfLines={2}
                >
                  {item.name}
                </Text>
                {item.category && (
                  <Text
                    style={[styles.itemCategory, { color: colors.textSecondary }]}
                    numberOfLines={1}
                  >
                    {item.category}
                  </Text>
                )}
              </TouchableOpacity>
            )}
          />
        )}
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  sheet: {
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 12,
    paddingHorizontal: 20,
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    alignSelf: "center",
    marginBottom: 16,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  closeBtn: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
  },
  closeBtnText: {
    fontSize: 16,
    fontWeight: "600",
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 16,
    gap: 8,
  },
  searchIcon: {
    fontSize: 14,
  },
  searchInput: {
    flex: 1,
    fontSize: 14,
    fontWeight: "500",
  },
  clearSearch: {
    fontSize: 13,
    paddingHorizontal: 4,
  },
  list: {
    paddingHorizontal: 4,
    paddingBottom: 4,
    gap: 12,
  },
  card: {
    width: 100,
    borderRadius: 14,
    borderWidth: 1,
    padding: 10,
    alignItems: "center",
  },
  imagePlaceholder: {
    width: 64,
    height: 64,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 8,
  },
  thumbImage: {
    width: 64,
    height: 64,
    borderRadius: 10,
  },
  initial: {
    fontSize: 26,
    fontWeight: "700",
  },
  itemName: {
    fontSize: 12,
    fontWeight: "600",
    textAlign: "center",
    lineHeight: 16,
  },
  itemCategory: {
    fontSize: 10,
    fontWeight: "500",
    textAlign: "center",
    marginTop: 3,
  },
  emptyState: {
    paddingVertical: 32,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    fontWeight: "500",
  },
});
