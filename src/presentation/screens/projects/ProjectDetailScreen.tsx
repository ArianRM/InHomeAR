import React, { useEffect, useState } from "react";
import {
  View,
  StyleSheet,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
  Pressable,
} from "react-native";
import {
  useNavigation,
  useRoute,
  RouteProp,
  NavigationProp,
} from "@react-navigation/native";
import { ROUTES } from "../../../app/navigation/routes";
import { useProjects } from "../../hooks/useProjects";
import { useTheme } from "../../hooks/useTheme";
import { StatusBadge } from "../../components/common/StatusBadge";
import { ARFurnitureItem } from "../../components/ar/ARFurnitureItem";
import { Project } from "../../../domain/entities/Project";
import { ProjectFurniture } from "../../../domain/entities/ProjectFurniture";
import { MainStackParamList } from "../../../app/navigation/MainNavigator";
import { shadows } from "../../theme/shadows";

type DetailRouteProp = RouteProp<
  MainStackParamList,
  typeof ROUTES.PROJECT_DETAIL
>;

export function ProjectDetailScreen() {
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const route = useRoute<DetailRouteProp>();
  const { projectId } = route.params as { projectId: string };
  const { getProjectById, getProjectFurniture } = useProjects();
  const { colors } = useTheme();
  const [project, setProject] = useState<Project | null>(null);
  const [items, setItems] = useState<ProjectFurniture[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      const [projectData, furniture] = await Promise.all([
        getProjectById(projectId),
        getProjectFurniture(projectId),
      ]);
      setProject(projectData);
      setItems(furniture);
      setLoading(false);
    }
    loadData();
  }, [projectId]);

  if (loading) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (!project) {
    return (
      <View style={[styles.center, { backgroundColor: colors.background }]}>
        <Text style={[styles.errorText, { color: colors.textSecondary }]}>
          Proyecto no encontrado.
        </Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ARFurnitureItem name={item.furnitureName} category={item.category} />
        )}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={() => (
          <>
            {/* Hero card */}
            <View
              style={[
                styles.heroCard,
                shadows.medium,
                { backgroundColor: colors.card, borderColor: colors.border },
              ]}
            >
              <View style={[styles.heroIcon, { backgroundColor: colors.primaryLight }]}>
                <Text style={[styles.heroIconText, { color: colors.primary }]}>
                  {project.name.charAt(0)}
                </Text>
              </View>
              <View style={styles.heroInfo}>
                <Text style={[styles.heroName, { color: colors.text }]}>
                  {project.name}
                </Text>
                {project.description ? (
                  <Text style={[styles.heroDesc, { color: colors.textSecondary }]}>
                    {project.description}
                  </Text>
                ) : null}
                <View style={styles.heroTags}>
                  <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
                    <Text style={[styles.tagText, { color: colors.textSecondary }]}>
                      {project.roomType}
                    </Text>
                  </View>
                  <View style={[styles.tag, { backgroundColor: colors.secondary }]}>
                    <Text style={[styles.tagText, { color: colors.textSecondary }]}>
                      {project.style}
                    </Text>
                  </View>
                  <StatusBadge label={project.status} status={project.status} />
                </View>
              </View>
            </View>

            {/* Actions */}
            <View style={styles.actions}>
              <TouchableOpacity
                style={[styles.actionBtn, { backgroundColor: colors.secondary, borderColor: colors.border }]}
                onPress={() =>
                  navigation.navigate(ROUTES.EDIT_PROJECT, { projectId: project.id })
                }
              >
                <Text style={[styles.actionBtnText, { color: colors.text }]}>
                  ✏️ Editar
                </Text>
              </TouchableOpacity>
              <Pressable
                style={({ pressed }) => [
                  styles.actionBtn,
                  styles.arBtn,
                  {
                    backgroundColor: colors.primary,
                    transform: [{ scale: pressed ? 0.97 : 1 }],
                  },
                ]}
                onPress={() =>
                  navigation.navigate(ROUTES.AR_PROJECT_VIEWER, {
                    projectId: project.id,
                  })
                }
                android_ripple={{ color: "rgba(255,255,255,0.2)" }}
              >
                <Text style={styles.arBtnText}>Ver en AR →</Text>
              </Pressable>
            </View>

            <Text style={[styles.sectionTitle, { color: colors.text }]}>
              Mobiliario asociado
              <Text style={[styles.sectionCount, { color: colors.textSecondary }]}>
                {"  "}{items.length} {items.length === 1 ? "mueble" : "muebles"}
              </Text>
            </Text>
          </>
        )}
        ListEmptyComponent={() => (
          <View style={[styles.emptyBox, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              No hay muebles asignados a este proyecto.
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
  },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  errorText: {
    fontSize: 16,
  },
  listContent: {
    padding: 24,
    paddingBottom: 40,
  },
  heroCard: {
    borderRadius: 20,
    borderWidth: 1,
    padding: 20,
    marginBottom: 16,
  },
  heroIcon: {
    width: 56,
    height: 56,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  heroIconText: {
    fontSize: 24,
    fontWeight: "700",
  },
  heroInfo: {
    gap: 8,
  },
  heroName: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.3,
  },
  heroDesc: {
    fontSize: 14,
    lineHeight: 20,
  },
  heroTags: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginTop: 4,
  },
  tag: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 12,
    fontWeight: "600",
  },
  actions: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 28,
  },
  actionBtn: {
    flex: 1,
    paddingVertical: 13,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
  },
  actionBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
  arBtn: {
    flex: 2,
    borderWidth: 0,
  },
  arBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "700",
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: -0.2,
    marginBottom: 14,
  },
  sectionCount: {
    fontSize: 14,
    fontWeight: "500",
  },
  emptyBox: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
  },
});
