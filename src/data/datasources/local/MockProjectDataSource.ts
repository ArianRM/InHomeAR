import { Project } from "../../../domain/entities/Project";
import { ProjectFurniture } from "../../../domain/entities/ProjectFurniture";
import { generateId } from "../../../shared/utils/idGenerator";

const initialProjects: Project[] = [
  {
    id: "project_001",
    userId: "user_001",
    name: "Diseño sala moderna",
    description: "Distribución elegante para sala moderna con muebles ligeros.",
    roomType: "Sala",
    style: "Moderno",
    status: "En progreso",
    unit: "meters",
    furnitureCount: 3,
    createdAt: new Date("2026-05-01T09:00:00.000Z").toISOString(),
    updatedAt: new Date("2026-05-05T14:30:00.000Z").toISOString(),
  },
  {
    id: "project_002",
    userId: "user_001",
    name: "Dormitorio minimalista",
    description: "Ambiente simple y funcional para descanso relajado.",
    roomType: "Dormitorio",
    style: "Minimalista",
    status: "Pendiente",
    unit: "meters",
    furnitureCount: 3,
    createdAt: new Date("2026-04-21T10:20:00.000Z").toISOString(),
    updatedAt: new Date("2026-04-21T10:20:00.000Z").toISOString(),
  },
  {
    id: "project_003",
    userId: "user_001",
    name: "Oficina funcional",
    description: "Oficina industrial organizada para productividad creativa.",
    roomType: "Oficina",
    style: "Industrial",
    status: "Finalizado",
    unit: "meters",
    furnitureCount: 3,
    createdAt: new Date("2026-03-15T08:15:00.000Z").toISOString(),
    updatedAt: new Date("2026-04-02T12:00:00.000Z").toISOString(),
  },
];

let projects: Project[] = [...initialProjects];

const initialFurniture: ProjectFurniture[] = [
  {
    id: "instance_001",
    projectId: "project_001",
    furnitureId: "furniture_001",
    furnitureName: "Sofá moderno",
    category: "Sofás",
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    isLocked: false,
    createdAt: new Date("2026-05-01T09:20:00.000Z").toISOString(),
    updatedAt: new Date("2026-05-05T14:30:00.000Z").toISOString(),
  },
  {
    id: "instance_002",
    projectId: "project_001",
    furnitureId: "furniture_002",
    furnitureName: "Mesa de centro",
    category: "Mesas",
    position: { x: 1.2, y: 0, z: 0 },
    rotation: { x: 0, y: 15, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    isLocked: false,
    createdAt: new Date("2026-05-01T09:35:00.000Z").toISOString(),
    updatedAt: new Date("2026-05-05T14:30:00.000Z").toISOString(),
  },
  {
    id: "instance_003",
    projectId: "project_001",
    furnitureId: "furniture_005",
    furnitureName: "Estante modular",
    category: "Estantes",
    position: { x: -1.1, y: 0, z: -1 },
    rotation: { x: 0, y: -20, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    isLocked: false,
    createdAt: new Date("2026-05-01T09:45:00.000Z").toISOString(),
    updatedAt: new Date("2026-05-05T14:30:00.000Z").toISOString(),
  },
  {
    id: "instance_004",
    projectId: "project_002",
    furnitureId: "furniture_004",
    furnitureName: "Cama queen",
    category: "Camas",
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    isLocked: false,
    createdAt: new Date("2026-04-21T10:35:00.000Z").toISOString(),
    updatedAt: new Date("2026-04-21T10:35:00.000Z").toISOString(),
  },
  {
    id: "instance_005",
    projectId: "project_002",
    furnitureId: "furniture_008",
    furnitureName: "Mesa de comedor",
    category: "Mesas",
    position: { x: 0, y: 0, z: 1.2 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    isLocked: false,
    createdAt: new Date("2026-04-21T10:45:00.000Z").toISOString(),
    updatedAt: new Date("2026-04-21T10:45:00.000Z").toISOString(),
  },
  {
    id: "instance_006",
    projectId: "project_003",
    furnitureId: "furniture_006",
    furnitureName: "Escritorio industrial",
    category: "Mesas",
    position: { x: 0, y: 0, z: 0 },
    rotation: { x: 0, y: 0, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    isLocked: false,
    createdAt: new Date("2026-03-15T08:40:00.000Z").toISOString(),
    updatedAt: new Date("2026-04-02T12:00:00.000Z").toISOString(),
  },
  {
    id: "instance_007",
    projectId: "project_003",
    furnitureId: "furniture_003",
    furnitureName: "Silla ergonómica",
    category: "Sillas",
    position: { x: 0.8, y: 0, z: 0 },
    rotation: { x: 0, y: -10, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    isLocked: false,
    createdAt: new Date("2026-03-15T08:45:00.000Z").toISOString(),
    updatedAt: new Date("2026-04-02T12:00:00.000Z").toISOString(),
  },
  {
    id: "instance_008",
    projectId: "project_003",
    furnitureId: "furniture_005",
    furnitureName: "Estante modular",
    category: "Estantes",
    position: { x: -0.9, y: 0, z: -0.8 },
    rotation: { x: 0, y: 25, z: 0 },
    scale: { x: 1, y: 1, z: 1 },
    isLocked: false,
    createdAt: new Date("2026-03-15T08:55:00.000Z").toISOString(),
    updatedAt: new Date("2026-04-02T12:00:00.000Z").toISOString(),
  },
];

export class MockProjectDataSource {
  async createProject(project: Project): Promise<Project> {
    const newProject = {
      ...project,
      id: generateId("project"),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      furnitureCount: 0,
    };
    projects = [newProject, ...projects];
    return Promise.resolve(newProject);
  }

  async getProjectsByUser(userId: string): Promise<Project[]> {
    return Promise.resolve(projects.filter((item) => item.userId === userId));
  }

  async getProjectById(projectId: string): Promise<Project | null> {
    return Promise.resolve(
      projects.find((item) => item.id === projectId) ?? null,
    );
  }

  async updateProject(project: Project): Promise<Project> {
    const updated = { ...project, updatedAt: new Date().toISOString() };
    projects = projects.map((item) =>
      item.id === project.id ? updated : item,
    );
    return Promise.resolve(updated);
  }

  async deleteProject(projectId: string): Promise<void> {
    projects = projects.filter((item) => item.id !== projectId);
    return Promise.resolve();
  }

  async searchProjects(userId: string, query: string): Promise<Project[]> {
    const lowerQuery = query.trim().toLowerCase();
    return Promise.resolve(
      projects.filter(
        (item) =>
          item.userId === userId &&
          item.name.toLowerCase().includes(lowerQuery),
      ),
    );
  }

  async getProjectFurniture(projectId: string): Promise<ProjectFurniture[]> {
    return Promise.resolve(
      initialFurniture.filter((item) => item.projectId === projectId),
    );
  }

  async saveProjectFurniture(
    projectId: string,
    furnitureItems: ProjectFurniture[],
  ): Promise<void> {
    const kept = initialFurniture.filter(
      (item) => item.projectId !== projectId,
    );
    initialFurniture.splice(
      0,
      initialFurniture.length,
      ...kept,
      ...furnitureItems,
    );
    return Promise.resolve();
  }

  async updateFurniturePosition(
    projectId: string,
    furnitureItem: ProjectFurniture,
  ): Promise<void> {
    const index = initialFurniture.findIndex(
      (item) => item.id === furnitureItem.id && item.projectId === projectId,
    );
    if (index >= 0) {
      initialFurniture[index] = {
        ...furnitureItem,
        updatedAt: new Date().toISOString(),
      };
    }
    return Promise.resolve();
  }

  async addFurnitureToProject(
    projectId: string,
    furnitureId: string,
  ): Promise<ProjectFurniture> {
    const furnitureById = initialFurniture.find(
      (item) => item.furnitureId === furnitureId,
    );
    const newFurniture: ProjectFurniture = {
      id: generateId("instance"),
      projectId,
      furnitureId,
      furnitureName: furnitureById?.furnitureName ?? "Mobiliario",
      category: furnitureById?.category ?? "Decoración",
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale: { x: 1, y: 1, z: 1 },
      isLocked: false,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    initialFurniture.push(newFurniture);
    projects = projects.map((item) =>
      item.id === projectId
        ? {
            ...item,
            furnitureCount: item.furnitureCount + 1,
            updatedAt: new Date().toISOString(),
          }
        : item,
    );
    return Promise.resolve(newFurniture);
  }
}
