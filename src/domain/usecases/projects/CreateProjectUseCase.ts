import { ProjectRepository } from "../../repositories/ProjectRepository";
import { Project } from "../../entities/Project";

export class CreateProjectUseCase {
  constructor(private projectRepository: ProjectRepository) {}

  async execute(project: Project): Promise<Project> {
    return await this.projectRepository.createProject(project);
  }
}
