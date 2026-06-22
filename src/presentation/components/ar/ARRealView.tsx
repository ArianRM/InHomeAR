import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { useTheme } from "../../hooks/useTheme";

// ARRealView is superseded by ARCameraWorkspace (uses @reactvision/react-viro).
// This stub prevents import errors in screens that may reference it.
export function ARRealView() {
  const { colors } = useTheme();
  return (
    <View style={[styles.root, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <Text style={[styles.text, { color: colors.textSecondary }]}>
        Usa ARCameraWorkspace para AR real.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    borderRadius: 12,
    borderWidth: 1,
    padding: 24,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 120,
  },
  text: { fontSize: 13, textAlign: "center" },
});
