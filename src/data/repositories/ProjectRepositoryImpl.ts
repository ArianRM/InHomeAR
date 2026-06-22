import { ProjectRepository } from "../../domain/repositories/ProjectRepository";
import { Project } from "../../domain/entities/Project";
import { ProjectFurniture } from "../../domain/entities/ProjectFurniture";
import { FirebaseProjectDataSource } from "../datasources/remote/FirebaseProjectDataSource";
import { MockProjectDataSource } from "../datasources/local/MockProjectDataSource";

export class ProjectRepositoryImpl implements ProjectRepository {
  private remote = new FirebaseProjectDataSource();
  private mock   = new MockProjectDataSource();

  async createProject(project: Project): Promise<Project> {
    try { return await this.remote.createProject(project); }
    catch { return this.mock.createProject(project); }
  }

  async getProjectsByUser(userId: string): Promise<Project[]> {
    try { return await this.remote.getProjectsByUser(userId); }
    catch { return this.mock.getProjectsByUser(userId); }
  }

  async getProjectById(projectId: string): Promise<Project | null> {
    try { return await this.remote.getProjectById(projectId); }
    catch { return this.mock.getProjectById(projectId); }
  }

  async updateProject(project: Project): Promise<Project> {
    try { return await this.remote.updateProject(project); }
    catch { return this.mock.updateProject(project); }
  }

  async deleteProject(projectId: string): Promise<void> {
    try { return await this.remote.deleteProject(projectId); }
    catch { return this.mock.deleteProject(projectId); }
  }

  async searchProjects(userId: string, searchQuery: string): Promise<Project[]> {
    try { return await this.remote.searchProjects(userId, searchQuery); }
    catch { return this.mock.searchProjects(userId, searchQuery); }
  }

  async getProjectFurniture(projectId: string): Promise<ProjectFurniture[]> {
    try { return await this.remote.getProjectFurniture(projectId); }
    catch { return this.mock.getProjectFurniture(projectId); }
  }

  async saveProjectFurniture(
    projectId: string,
    furnitureItems: ProjectFurniture[],
  ): Promise<void> {
    try { return await this.remote.saveProjectFurniture(projectId, furnitureItems); }
    catch { return this.mock.saveProjectFurniture(projectId, furnitureItems); }
  }

  async updateFurniturePosition(
    projectId: string,
    furnitureItem: ProjectFurniture,
  ): Promise<void> {
    try { return await this.remote.updateFurniturePosition(projectId, furnitureItem); }
    catch { return this.mock.updateFurniturePosition(projectId, furnitureItem); }
  }

  async addFurnitureToProject(
    projectId: string,
    furnitureId: string,
  ): Promise<ProjectFurniture> {
    try { return await this.remote.addFurnitureToProject(projectId, furnitureId); }
    catch { return this.mock.addFurnitureToProject(projectId, furnitureId); }
  }
}
