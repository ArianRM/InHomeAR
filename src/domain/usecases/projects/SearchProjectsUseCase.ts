import { ProjectRepository } from "../../repositories/ProjectRepository";
import { Project } from "../../entities/Project";

export class SearchProjectsUseCase {
  constructor(private projectRepository: ProjectRepository) {}

  async execute(userId: string, query: string): Promise<Project[]> {
    return await this.projectRepository.searchProjects(userId, query);
  }
}
