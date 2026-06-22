import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";
import { AppButton } from "../../components/common/AppButton";
import { AppInput } from "../../components/common/AppInput";
import { useTheme } from "../../hooks/useTheme";
import { projectTypes } from "../../../shared/constants/projectTypes";
import { decorativeStyles } from "../../../shared/constants/decorativeStyles";

type ProjectFormProps = {
  values: Record<string, string>;
  errors: Record<string, string | null>;
  onChange: (field: string, value: string) => void;
  onSubmit: () => void;
  submitLabel: string;
};

export function ProjectForm({
  values,
  errors,
  onChange,
  onSubmit,
  submitLabel,
}: ProjectFormProps) {
  const { colors } = useTheme();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.container}
      showsVerticalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
    >
      <AppInput
        label="Nombre del proyecto"
        value={values.name}
        onChangeText={(text) => onChange("name", text)}
        error={errors.name}
      />
      <AppInput
        label="Descripción"
        value={values.description}
        onChangeText={(text) => onChange("description", text)}
        error={errors.description}
        multiline
      />

      <Text style={[styles.label, { color: colors.textSecondary }]}>
        Tipo de ambiente
      </Text>
      <View style={styles.optionGroup}>
        {projectTypes.map((item) => {
          const selected = values.roomType === item;
          return (
            <Pressable
              key={item}
              style={[
                styles.option,
                {
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected ? colors.primary : colors.surface,
                },
              ]}
              onPress={() => onChange("roomType", item)}
            >
              <Text
                style={[
                  styles.optionLabel,
                  { color: selected ? "#fff" : colors.text },
                ]}
              >
                {item}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {errors.roomType ? (
        <Text style={[styles.fieldError, { color: colors.error }]}>
          {errors.roomType}
        </Text>
      ) : null}

      <Text style={[styles.label, { color: colors.textSecondary }]}>
        Estilo decorativo
      </Text>
      <View style={styles.optionGroup}>
        {decorativeStyles.map((item) => {
          const selected = values.style === item;
          return (
            <Pressable
              key={item}
              style={[
                styles.option,
                {
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected ? colors.primary : colors.surface,
                },
              ]}
              onPress={() => onChange("style", item)}
            >
              <Text
                style={[
                  styles.optionLabel,
                  { color: selected ? "#fff" : colors.text },
                ]}
              >
                {item}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {errors.style ? (
        <Text style={[styles.fieldError, { color: colors.error }]}>
          {errors.style}
        </Text>
      ) : null}

      <Text style={[styles.label, { color: colors.textSecondary }]}>
        Unidad de medida
      </Text>
      <View style={styles.optionGroup}>
        {(["meters", "centimeters"] as const).map((unit) => {
          const selected = values.unit === unit;
          return (
            <Pressable
              key={unit}
              style={[
                styles.option,
                {
                  borderColor: selected ? colors.primary : colors.border,
                  backgroundColor: selected ? colors.primary : colors.surface,
                },
              ]}
              onPress={() => onChange("unit", unit)}
            >
              <Text
                style={[
                  styles.optionLabel,
                  { color: selected ? "#fff" : colors.text },
                ]}
              >
                {unit === "meters" ? "Metros" : "Centímetros"}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <View style={styles.submitWrapper}>
        <AppButton title={submitLabel} onPress={onSubmit} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: {
    flex: 1,
  },
  container: {
    paddingBottom: 32,
  },
  label: {
    marginLeft: 4,
    marginBottom: 8,
    fontSize: 14,
    fontWeight: "600",
  },
  optionGroup: {
    flexDirection: "row",
    flexWrap: "wrap",
    marginBottom: 16,
  },
  option: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    borderWidth: 1,
    marginRight: 8,
    marginBottom: 8,
  },
  optionLabel: {
    fontWeight: "600",
  },
  fieldError: {
    marginLeft: 4,
    marginTop: -10,
    marginBottom: 10,
    fontSize: 13,
  },
  submitWrapper: {
    marginTop: 8,
  },
});
