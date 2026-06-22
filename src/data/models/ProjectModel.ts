export interface ProjectModel {
  id: string;
  userId: string;
  name: string;
  description?: string;
  roomType: "Sala" | "Dormitorio" | "Comedor" | "Oficina" | "Cocina" | "Otro";
  style:
    | "Moderno"
    | "Minimalista"
    | "Industrial"
    | "Clásico"
    | "Nórdico"
    | "Otro";
  status: "Pendiente" | "En progreso" | "Finalizado";
  unit: "meters" | "centimeters";
  furnitureCount: number;
  createdAt: string;
  updatedAt: string;
}
