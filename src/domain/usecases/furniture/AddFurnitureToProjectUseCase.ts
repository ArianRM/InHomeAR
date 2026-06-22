import { ProjectRepository } from "../../repositories/ProjectRepository";
import { ProjectFurniture } from "../../entities/ProjectFurniture";

export class AddFurnitureToProjectUseCase {
  constructor(private projectRepository: ProjectRepository) {}

  async execute(
    projectId: string,
    furnitureId: string,
  ): Promise<ProjectFurniture> {
    return await this.projectRepository.addFurnitureToProject(
      projectId,
      furnitureId,
    );
  }
}
