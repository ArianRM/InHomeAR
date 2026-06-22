import { StyleSheet, Text, View, Pressable, TouchableOpacity } from "react-native";
import { StatusBadge } from "../../components/common/StatusBadge";
import { useTheme } from "../../hooks/useTheme";
import { Project } from "../../../domain/entities/Project";
import { formatDate } from "../../../shared/utils/dateFormatter";
import { shadows } from "../../theme/shadows";

type ProjectCardProps = {
  project: Project;
  onView: () => void;
  onEdit: () => void;
  onDelete: () => void;
  onOpenAR: () => void;
};

export function ProjectCard({
  project,
  onView,
  onEdit,
  onDelete,
  onOpenAR,
}: ProjectCardProps) {
  const { colors } = useTheme();

  return (
    <Pressable
      onPress={onView}
      android_ripple={{ color: `${colors.primary}10` }}
      style={({ pressed }) => [
        styles.card,
        shadows.medium,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          transform: [{ scale: pressed ? 0.99 : 1 }],
        },
      ]}
    >
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Text style={[styles.name, { color: colors.text }]} numberOfLines={1}>
            {project.name}
          </Text>
          <View style={styles.tags}>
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
          </View>
        </View>
        <StatusBadge label={project.status} status={project.status} />
      </View>

      <View style={[styles.divider, { backgroundColor: colors.border }]} />

      <View style={styles.meta}>
        <Text style={[styles.metaText, { color: colors.textSecondary }]}>
          {formatDate(project.createdAt)}
        </Text>
        <Text style={[styles.metaText, { color: colors.textSecondary }]}>
          {project.furnitureCount} muebles
        </Text>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.secondary }]}
          onPress={onEdit}
        >
          <Text style={[styles.actionBtnText, { color: colors.text }]}>Editar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, { backgroundColor: colors.errorLight }]}
          onPress={onDelete}
        >
          <Text style={[styles.actionBtnText, { color: colors.error }]}>Eliminar</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.actionBtn, styles.arBtn, { backgroundColor: colors.primary }]}
          onPress={onOpenAR}
        >
          <Text style={styles.arBtnText}>Abrir AR</Text>
        </TouchableOpacity>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 16,
    padding: 18,
    marginBottom: 14,
    borderWidth: 1,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  headerLeft: {
    flex: 1,
    marginRight: 12,
  },
  name: {
    fontSize: 16,
    fontWeight: "700",
    marginBottom: 8,
    letterSpacing: -0.2,
  },
  tags: {
    flexDirection: "row",
    gap: 6,
  },
  tag: {
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 6,
  },
  tagText: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 0.1,
  },
  divider: {
    height: 1,
    marginBottom: 12,
  },
  meta: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  metaText: {
    fontSize: 12,
    fontWeight: "500",
  },
  actions: {
    flexDirection: "row",
    gap: 8,
  },
  actionBtn: {
    paddingVertical: 9,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: "600",
  },
  arBtn: {
    flex: 1,
  },
  arBtnText: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "600",
  },
});
