import { ReactNode } from "react";
import { View, StyleSheet, Text, Switch, TouchableOpacity, ScrollView } from "react-native";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../hooks/useTheme";
import { shadows } from "../../theme/shadows";

type SettingRowProps = {
  label: string;
  onPress?: () => void;
  right?: ReactNode;
  danger?: boolean;
  colors: ReturnType<typeof useTheme>["colors"];
};

function SettingRow({ label, onPress, right, danger, colors }: SettingRowProps) {
  return (
    <TouchableOpacity
      style={[
        styles.settingRow,
        { borderBottomColor: colors.border },
      ]}
      onPress={onPress}
      activeOpacity={0.6}
    >
      <Text
        style={[
          styles.settingLabel,
          { color: danger ? colors.error : colors.text },
        ]}
      >
        {label}
      </Text>
      {right ?? (
        <Text style={[styles.settingChevron, { color: colors.textSecondary }]}>
          ›
        </Text>
      )}
    </TouchableOpacity>
  );
}

export function ProfileScreen() {
  const { user, signOut } = useAuth();
  const { colors, mode, toggleTheme } = useTheme();

  const initials = (user?.name ?? "U")
    .split(" ")
    .slice(0, 2)
    .map((s) => s.charAt(0))
    .join("")
    .toUpperCase();

  return (
    <ScrollView
      style={[styles.outer, { backgroundColor: colors.background }]}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
    >
      {/* Avatar + info */}
      <View style={styles.profileSection}>
        <View style={[styles.avatar, { backgroundColor: colors.primaryLight }]}>
          <Text style={[styles.avatarText, { color: colors.primary }]}>
            {initials}
          </Text>
        </View>
        <Text style={[styles.name, { color: colors.text }]}>
          {user?.name ?? "Usuario"}
        </Text>
        <Text style={[styles.email, { color: colors.textSecondary }]}>
          {user?.email ?? "Sin correo registrado"}
        </Text>
      </View>

      {/* Appearance */}
      <View style={styles.group}>
        <Text style={[styles.groupLabel, { color: colors.textSecondary }]}>
          APARIENCIA
        </Text>
        <View
          style={[
            styles.groupCard,
            shadows.small,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <SettingRow
            label="Modo oscuro"
            colors={colors}
            right={
              <Switch
                value={mode === "dark"}
                onValueChange={toggleTheme}
                thumbColor={mode === "dark" ? colors.primary : "#fff"}
                trackColor={{ false: colors.border, true: `${colors.primary}60` }}
              />
            }
          />
        </View>
      </View>

      {/* Account */}
      <View style={styles.group}>
        <Text style={[styles.groupLabel, { color: colors.textSecondary }]}>
          CUENTA
        </Text>
        <View
          style={[
            styles.groupCard,
            shadows.small,
            { backgroundColor: colors.card, borderColor: colors.border },
          ]}
        >
          <SettingRow
            label="Preferencias de la app"
            colors={colors}
            onPress={() => {}}
          />
          <SettingRow
            label="Cerrar sesión"
            colors={colors}
            danger
            onPress={signOut}
            right={null}
          />
        </View>
      </View>

      <Text style={[styles.version, { color: colors.disabled }]}>
        InHomeAR v1.0.0
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  outer: {
    flex: 1,
  },
  container: {
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 48,
  },
  profileSection: {
    alignItems: "center",
    marginBottom: 36,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  avatarText: {
    fontSize: 28,
    fontWeight: "700",
    letterSpacing: -0.5,
  },
  name: {
    fontSize: 22,
    fontWeight: "700",
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  email: {
    fontSize: 14,
    fontWeight: "500",
  },
  group: {
    marginBottom: 24,
  },
  groupLabel: {
    fontSize: 11,
    fontWeight: "700",
    letterSpacing: 1,
    marginBottom: 8,
    marginLeft: 4,
  },
  groupCard: {
    borderRadius: 16,
    borderWidth: 1,
    overflow: "hidden",
  },
  settingRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 16,
    paddingHorizontal: 18,
    borderBottomWidth: 1,
  },
  settingLabel: {
    fontSize: 15,
    fontWeight: "500",
  },
  settingChevron: {
    fontSize: 22,
    fontWeight: "300",
  },
  version: {
    textAlign: "center",
    fontSize: 12,
    fontWeight: "500",
  },
});
