import { StyleSheet, Text, View } from "react-native";
import { useTheme } from "../../hooks/useTheme";

export function ARMockCanvas() {
  const { colors } = useTheme();

  return (
    <View
      style={[
        styles.canvas,
        { backgroundColor: colors.surface, borderColor: colors.border },
      ]}
    >
      <Text style={[styles.label, { color: colors.text }]}>
        [Vista simulada AR]
      </Text>
      <Text style={[styles.hint, { color: colors.textSecondary }]}>
        Aquí se desplegará el ambiente y los objetos 3D en la próxima fase.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: {
    height: 240,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 18,
    marginVertical: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: "700",
  },
  hint: {
    fontSize: 14,
    marginTop: 10,
    textAlign: "center",
  },
});
