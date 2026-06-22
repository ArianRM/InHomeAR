import React, { useMemo, useState } from "react";
import { View, StyleSheet, Text, FlatList, Pressable } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ROUTES } from "../../../app/navigation/routes";
import { useProjects } from "../../hooks/useProjects";
import { useTheme } from "../../hooks/useTheme";
import { ProjectCard } from "../../components/projects/ProjectCard";
import { AppInput } from "../../components/common/AppInput";
import { MainStackParamList } from "../../../app/navigation/MainNavigator";

export function ProjectsScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { projects, deleteProject } = useProjects();
  const { colors } = useTheme();
  const [search, setSearch] = useState("");

  const filteredProjects = useMemo(() => {
    if (!search.trim()) return projects;
    const q = search.toLowerCase();
    return projects.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q),
    );
  }, [projects, search]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.title, { color: colors.text }]}>Proyectos</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {projects.length} {projects.length === 1 ? "proyecto" : "proyectos"}
          </Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate(ROUTES.CREATE_PROJECT)}
          style={[styles.newBtn, { backgroundColor: colors.primary }]}
          android_ripple={{ color: "rgba(255,255,255,0.2)" }}
        >
          <Text style={styles.newBtnText}>+ Nuevo</Text>
        </Pressable>
      </View>

      <AppInput
        value={search}
        onChangeText={setSearch}
        placeholder="Buscar proyectos..."
      />

      <FlatList
        data={filteredProjects}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ProjectCard
            project={item}
            onView={() =>
              navigation.navigate(ROUTES.PROJECT_DETAIL, { projectId: item.id })
            }
            onEdit={() =>
              navigation.navigate(ROUTES.EDIT_PROJECT, { projectId: item.id })
            }
            onDelete={() => deleteProject(item.id)}
            onOpenAR={() =>
              navigation.navigate(ROUTES.AR_PROJECT_VIEWER, {
                projectId: item.id,
              })
            }
          />
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={() => (
          <View style={[styles.emptyBox, { borderColor: colors.border, backgroundColor: colors.secondary }]}>
            <Text style={[styles.emptyTitle, { color: colors.text }]}>
              Sin proyectos
            </Text>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              {search ? "No hay resultados para tu búsqueda." : "Crea tu primer proyecto de diseño AR."}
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
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 2,
  },
  newBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  newBtnText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 14,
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
    lineHeight: 20,
  },
});
