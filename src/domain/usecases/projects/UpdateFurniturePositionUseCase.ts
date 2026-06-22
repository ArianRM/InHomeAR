import { ProjectRepository } from "../../repositories/ProjectRepository";
import { ProjectFurniture } from "../../entities/ProjectFurniture";

export class UpdateFurniturePositionUseCase {
  constructor(private projectRepository: ProjectRepository) {}

  async execute(
    projectId: string,
    furnitureItem: ProjectFurniture,
  ): Promise<void> {
    return await this.projectRepository.updateFurniturePosition(
      projectId,
      furnitureItem,
    );
  }
}
