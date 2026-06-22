import React, { useEffect, useState } from "react";
import { View, StyleSheet, Text, ActivityIndicator, Alert } from "react-native";
import {
  useNavigation,
  useRoute,
  RouteProp,
  NavigationProp,
} from "@react-navigation/native";
import { ProjectForm } from "../../components/projects/ProjectForm";
import { useProjects } from "../../hooks/useProjects";
import { useTheme } from "../../hooks/useTheme";
import { ROUTES } from "../../../app/navigation/routes";
import { MainStackParamList } from "../../../app/navigation/MainNavigator";

type EditRouteProp = RouteProp<MainStackParamList, typeof ROUTES.EDIT_PROJECT>;

type EditFormValues = {
  id: string;
  name: string;
  description: string;
  roomType: "Sala" | "Dormitorio" | "Comedor" | "Oficina" | "Cocina" | "Otro";
  style: "Moderno" | "Minimalista" | "Industrial" | "Clásico" | "Nórdico" | "Otro";
  unit: "meters" | "centimeters";
  createdAt: string;
  userId: string;
};

function validateProject(
  values: Pick<EditFormValues, "name" | "description" | "roomType" | "style">,
): Record<string, string | null> {
  const errors: Record<string, string | null> = {};
  if (!values.name) errors.name = "Nombre es requerido.";
  if (!values.description) errors.description = "Descripción es requerida.";
  if (!values.roomType) errors.roomType = "Selecciona un tipo de ambiente.";
  if (!values.style) errors.style = "Selecciona un estilo decorativo.";
  return errors;
}

export function EditProjectScreen() {
  const navigation = useNavigation<NavigationProp<MainStackParamList>>();
  const route = useRoute<EditRouteProp>();
  const { projectId } = route.params as { projectId: string };
  const { getProjectById, updateProject } = useProjects();
  const { colors } = useTheme();
  const [isLoading, setIsLoading] = useState(true);
  const [values, setValues] = useState<EditFormValues>({
    id: "",
    name: "",
    description: "",
    roomType: "Sala",
    style: "Moderno",
    unit: "meters",
    createdAt: "",
    userId: "",
  });
  const [errors, setErrors] = useState<Record<string, string | null>>({});

  useEffect(() => {
    async function loadProject() {
      const project = await getProjectById(projectId);
      if (!project) {
        Alert.alert("Error", "Proyecto no encontrado");
        navigation.goBack();
        return;
      }
      setValues({
        id: project.id,
        name: project.name,
        description: project.description ?? "",
        roomType: project.roomType,
        style: project.style,
        unit: project.unit || "meters",
        createdAt: project.createdAt,
        userId: project.userId,
      });
      setIsLoading(false);
    }
    loadProject();
  }, [projectId]);

  const handleSubmit = async () => {
    const nextErrors = validateProject(values);
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    await updateProject({
      id: values.id,
      name: values.name,
      description: values.description,
      roomType: values.roomType,
      style: values.style,
      unit: values.unit,
      createdAt: values.createdAt,
      updatedAt: new Date().toISOString(),
      status: "En progreso",
      furnitureCount: 0,
      userId: values.userId,
    });
    navigation.goBack();
  };

  if (isLoading) {
    return (
      <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <Text style={[styles.title, { color: colors.text }]}>Editar proyecto</Text>
      <ProjectForm
        values={values}
        errors={errors}
        onChange={(field, value) =>
          setValues((prev) => ({ ...prev, [field]: value }))
        }
        onSubmit={handleSubmit}
        submitLabel="Guardar cambios"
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
});
