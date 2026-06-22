import { ProjectRepository } from "../../repositories/ProjectRepository";
import { Project } from "../../entities/Project";

export class UpdateProjectUseCase {
  constructor(private projectRepository: ProjectRepository) {}

  async execute(project: Project): Promise<Project> {
    return await this.projectRepository.updateProject(project);
  }
}
