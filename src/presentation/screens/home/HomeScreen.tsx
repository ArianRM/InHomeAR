import React from "react";
import {
  View,
  StyleSheet,
  Text,
  FlatList,
  Pressable,
  TouchableOpacity,
} from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useProjects } from "../../hooks/useProjects";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../hooks/useTheme";
import { ProjectSummaryCard } from "../../components/projects/ProjectSummaryCard";
import { StatusBadge } from "../../components/common/StatusBadge";
import { MainStackParamList } from "../../../app/navigation/MainNavigator";
import { shadows } from "../../theme/shadows";

export function HomeScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { projects } = useProjects();
  const { user } = useAuth();
  const { colors } = useTheme();

  const recentProjects = projects.slice(0, 3);
  const firstName = user?.name?.split(" ")[0] ?? "Usuario";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={[styles.greeting, { color: colors.textSecondary }]}>
            Hola, {firstName} 👋
          </Text>
          <Text style={[styles.title, { color: colors.text }]}>
            Tu espacio AR
          </Text>
        </View>
        <Pressable
          onPress={() => navigation.navigate("Profile")}
          style={[styles.avatar, { backgroundColor: colors.primaryLight }]}
        >
          <Text style={[styles.avatarText, { color: colors.primary }]}>
            {firstName.charAt(0).toUpperCase()}
          </Text>
        </Pressable>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <ProjectSummaryCard title="Proyectos" value={projects.length} />
        <ProjectSummaryCard
          title="Recientes"
          value={recentProjects.length}
          color={colors.accentGreen}
        />
      </View>

      {/* Quick action */}
      <Pressable
        onPress={() => navigation.navigate("FurnitureCatalog")}
        android_ripple={{ color: "rgba(255,255,255,0.2)" }}
        style={({ pressed }) => [
          styles.catalogBanner,
          { backgroundColor: colors.primary, transform: [{ scale: pressed ? 0.99 : 1 }] },
        ]}
      >
        <View>
          <Text style={styles.bannerTitle}>Catálogo de muebles</Text>
          <Text style={styles.bannerSub}>Explora más de 50 modelos 3D</Text>
        </View>
        <Text style={styles.bannerArrow}>→</Text>
      </Pressable>

      {/* Recent projects */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Proyectos recientes
        </Text>
        <TouchableOpacity onPress={() => navigation.navigate("Projects")}>
          <Text style={[styles.sectionLink, { color: colors.primary }]}>
            Ver todos
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={recentProjects}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <Pressable
            android_ripple={{ color: `${colors.primary}10` }}
            style={({ pressed }) => [
              styles.projectRow,
              shadows.small,
              {
                backgroundColor: colors.card,
                borderColor: colors.border,
                transform: [{ scale: pressed ? 0.99 : 1 }],
              },
            ]}
            onPress={() =>
              navigation.navigate("ProjectDetail", { projectId: item.id })
            }
          >
            <View style={[styles.projectIcon, { backgroundColor: colors.primaryLight }]}>
              <Text style={[styles.projectIconText, { color: colors.primary }]}>
                {item.name.charAt(0)}
              </Text>
            </View>
            <View style={styles.projectInfo}>
              <Text style={[styles.projectName, { color: colors.text }]}>
                {item.name}
              </Text>
              <Text style={[styles.projectMeta, { color: colors.textSecondary }]}>
                {item.roomType} · {item.style}
              </Text>
            </View>
            <StatusBadge label={item.status} status={item.status} />
          </Pressable>
        )}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={() => (
          <View style={[styles.emptyBox, { backgroundColor: colors.secondary, borderColor: colors.border }]}>
            <Text style={[styles.emptyText, { color: colors.textSecondary }]}>
              Aún no tienes proyectos.{"\n"}¡Crea el primero!
            </Text>
            <TouchableOpacity
              style={[styles.emptyBtn, { backgroundColor: colors.primaryLight }]}
              onPress={() => navigation.navigate("CreateProject")}
            >
              <Text style={[styles.emptyBtnText, { color: colors.primary }]}>
                Crear proyecto
              </Text>
            </TouchableOpacity>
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
    marginBottom: 24,
  },
  greeting: {
    fontSize: 14,
    fontWeight: "500",
    marginBottom: 2,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 18,
    fontWeight: "700",
  },
  statsRow: {
    flexDirection: "row",
    marginBottom: 16,
  },
  catalogBanner: {
    borderRadius: 16,
    padding: 18,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },
  bannerTitle: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    marginBottom: 2,
  },
  bannerSub: {
    color: "rgba(255,255,255,0.7)",
    fontSize: 13,
  },
  bannerArrow: {
    color: "#fff",
    fontSize: 22,
    fontWeight: "300",
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    letterSpacing: -0.2,
  },
  sectionLink: {
    fontSize: 14,
    fontWeight: "600",
  },
  projectRow: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: 1,
    gap: 12,
  },
  projectIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
  },
  projectIconText: {
    fontSize: 18,
    fontWeight: "700",
  },
  projectInfo: {
    flex: 1,
  },
  projectName: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 3,
  },
  projectMeta: {
    fontSize: 12,
    fontWeight: "500",
  },
  listContent: {
    paddingBottom: 24,
  },
  emptyBox: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 28,
    alignItems: "center",
    gap: 16,
    marginTop: 8,
  },
  emptyText: {
    fontSize: 14,
    textAlign: "center",
    lineHeight: 20,
  },
  emptyBtn: {
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 10,
  },
  emptyBtnText: {
    fontSize: 14,
    fontWeight: "600",
  },
});
