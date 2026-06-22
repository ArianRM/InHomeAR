import { ProjectRepository } from "../../repositories/ProjectRepository";

export class DeleteProjectUseCase {
  constructor(private projectRepository: ProjectRepository) {}

  async execute(projectId: string): Promise<void> {
    return await this.projectRepository.deleteProject(projectId);
  }
}
