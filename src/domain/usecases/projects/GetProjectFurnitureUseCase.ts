import { ProjectRepository } from "../../repositories/ProjectRepository";
import { ProjectFurniture } from "../../entities/ProjectFurniture";

export class GetProjectFurnitureUseCase {
  constructor(private projectRepository: ProjectRepository) {}

  async execute(projectId: string): Promise<ProjectFurniture[]> {
    return await this.projectRepository.getProjectFurniture(projectId);
  }
}
