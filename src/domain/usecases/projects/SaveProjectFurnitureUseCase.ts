import { ProjectRepository } from "../../repositories/ProjectRepository";
import { ProjectFurniture } from "../../entities/ProjectFurniture";

export class SaveProjectFurnitureUseCase {
  constructor(private projectRepository: ProjectRepository) {}

  async execute(
    projectId: string,
    furnitureItems: ProjectFurniture[],
  ): Promise<void> {
    return await this.projectRepository.saveProjectFurniture(
      projectId,
      furnitureItems,
    );
  }
}
