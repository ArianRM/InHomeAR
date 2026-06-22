import { ProjectRepository } from "../../repositories/ProjectRepository";
import { Project } from "../../entities/Project";

export class GetProjectByIdUseCase {
  constructor(private projectRepository: ProjectRepository) {}

  async execute(projectId: string): Promise<Project | null> {
    return await this.projectRepository.getProjectById(projectId);
  }
}
