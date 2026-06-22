import { Project } from "../entities/Project";
import { ProjectFurniture } from "../entities/ProjectFurniture";

export interface ProjectRepository {
  createProject(project: Project): Promise<Project>;
  getProjectsByUser(userId: string): Promise<Project[]>;
  getProjectById(projectId: string): Promise<Project | null>;
  updateProject(project: Project): Promise<Project>;
  deleteProject(projectId: string): Promise<void>;
  searchProjects(userId: string, query: string): Promise<Project[]>;
  getProjectFurniture(projectId: string): Promise<ProjectFurniture[]>;
  saveProjectFurniture(
    projectId: string,
    furnitureItems: ProjectFurniture[],
  ): Promise<void>;
  updateFurniturePosition(
    projectId: string,
    furnitureItem: ProjectFurniture,
  ): Promise<void>;
  addFurnitureToProject(
    projectId: string,
    furnitureId: string,
  ): Promise<ProjectFurniture>;
}
