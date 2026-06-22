import React, { useState } from "react";
import { View, StyleSheet, Text } from "react-native";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ProjectForm } from "../../components/projects/ProjectForm";
import { useProjects } from "../../hooks/useProjects";
import { useAuth } from "../../hooks/useAuth";
import { useTheme } from "../../hooks/useTheme";
import { Project } from "../../../domain/entities/Project";
import { generateId } from "../../../shared/utils/idGenerator";
import { AppButton } from "../../components/common/AppButton";
import { MainStackParamList } from "../../../app/navigation/MainNavigator";

type ProjectFormValues = {
  name: string;
  description: string;
  roomType: string;
  style: string;
  unit: string;
};

function validateProject(values: ProjectFormValues): Record<string, string | null> {
  const errors: Record<string, string | null> = {};
  if (!values.name) errors.name = "Nombre es requerido.";
  if (!values.description) errors.description = "Descripción es requerida.";
  if (!values.roomType) errors.roomType = "Selecciona un tipo de ambiente.";
  if (!values.style) errors.style = "Selecciona un estilo decorativo.";
  return errors;
}

export function CreateProjectScreen() {
  const navigation =
    useNavigation<NativeStackNavigationProp<MainStackParamList>>();
  const { createProject } = useProjects();
  const { user } = useAuth();
  const { colors } = useTheme();

  const [values, setValues] = useState<ProjectFormValues>({
    name: "",
    description: "",
    roomType: "",
    style: "",
    unit: "meters",
  });
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  const handleSubmit = async () => {
    const nextErrors = validateProject(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    const newProject: Project = {
      id: generateId("project"),
      name: values.name,
      description: values.description,
      roomType: values.roomType,
      style: values.style,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: "En progreso",
      furnitureCount: 0,
      userId: user?.id ?? "default-user",
      unit: values.unit,
    } as Project;

    await createProject(newProject);
    navigation.goBack();
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>
        Crear nuevo proyecto
      </Text>
      <ProjectForm
        values={values}
        errors={errors}
        onChange={(field, value) =>
          setValues((prev) => ({ ...prev, [field]: value }))
        }
        onSubmit={handleSubmit}
        submitLabel="Guardar proyecto"
      />
      <AppButton
        title="Cancelar"
        variant="secondary"
        onPress={() => navigation.goBack()}
        style={styles.cancelButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    marginBottom: 18,
  },
  cancelButton: {
    marginTop: 12,
  },
});
