import { ProjectRepository } from "../../repositories/ProjectRepository";
import { Project } from "../../entities/Project";

export class GetProjectsUseCase {
  constructor(private projectRepository: ProjectRepository) {}

  async execute(userId: string): Promise<Project[]> {
    return await this.projectRepository.getProjectsByUser(userId);
  }
}
