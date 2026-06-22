import {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from "react";
import { ProjectRepositoryImpl } from "../../data/repositories/ProjectRepositoryImpl";
import { Project } from "../../domain/entities/Project";
import { ProjectFurniture } from "../../domain/entities/ProjectFurniture";
import { useAuthContext } from "./AuthProvider";

type ProjectContextValue = {
  projects: Project[];
  isLoading: boolean;
  error: string | null;
  refreshProjects: () => Promise<void>;
  createProject: (project: Project) => Promise<Project>;
  updateProject: (project: Project) => Promise<Project>;
  deleteProject: (projectId: string) => Promise<void>;
  searchProjects: (query: string) => Promise<Project[]>;
  getProjectById: (projectId: string) => Promise<Project | null>;
  getProjectFurniture: (projectId: string) => Promise<ProjectFurniture[]>;
  addFurnitureToProject: (
    projectId: string,
    furnitureId: string,
  ) => Promise<ProjectFurniture>;
  saveProjectFurniture: (
    projectId: string,
    furnitureItems: ProjectFurniture[],
  ) => Promise<void>;
  updateFurniturePosition: (
    projectId: string,
    furnitureItem: ProjectFurniture,
  ) => Promise<void>;
};

const ProjectContext = createContext<ProjectContextValue | undefined>(
  undefined,
);
const projectRepository = new ProjectRepositoryImpl();

export function ProjectProvider({ children }: { children: ReactNode }) {
  const { user } = useAuthContext();
  const [projects, setProjects] = useState<Project[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProjects = async () => {
    if (!user) {
      setProjects([]);
      return;
    }
    setIsLoading(true);
    setError(null);
    try {
      const loadedProjects = await projectRepository.getProjectsByUser(user.id);
      setProjects(loadedProjects);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadProjects();
  }, [user?.id]);

  const createProject = async (project: Project) => {
    setIsLoading(true);
    setError(null);
    try {
      const createdProject = await projectRepository.createProject(project);
      setProjects((prev) => [createdProject, ...prev]);
      return createdProject;
    } catch (error) {
      setError((error as Error).message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProject = async (project: Project) => {
    setIsLoading(true);
    setError(null);
    try {
      const updatedProject = await projectRepository.updateProject(project);
      setProjects((prev) =>
        prev.map((item) =>
          item.id === updatedProject.id ? updatedProject : item,
        ),
      );
      return updatedProject;
    } catch (error) {
      setError((error as Error).message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteProject = async (projectId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      await projectRepository.deleteProject(projectId);
      setProjects((prev) => prev.filter((project) => project.id !== projectId));
    } catch (error) {
      setError((error as Error).message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const searchProjects = async (query: string) => {
    if (!user) {
      return [];
    }
    setIsLoading(true);
    setError(null);
    try {
      return await projectRepository.searchProjects(user.id, query);
    } catch (error) {
      setError((error as Error).message);
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const getProjectById = async (projectId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      return await projectRepository.getProjectById(projectId);
    } catch (error) {
      setError((error as Error).message);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const getProjectFurniture = async (projectId: string) => {
    setIsLoading(true);
    setError(null);
    try {
      return await projectRepository.getProjectFurniture(projectId);
    } catch (error) {
      setError((error as Error).message);
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  const addFurnitureToProject = async (
    projectId: string,
    furnitureId: string,
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      return await projectRepository.addFurnitureToProject(
        projectId,
        furnitureId,
      );
    } catch (error) {
      setError((error as Error).message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const saveProjectFurniture = async (
    projectId: string,
    furnitureItems: ProjectFurniture[],
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      await projectRepository.saveProjectFurniture(projectId, furnitureItems);
    } catch (error) {
      setError((error as Error).message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateFurniturePosition = async (
    projectId: string,
    furnitureItem: ProjectFurniture,
  ) => {
    setIsLoading(true);
    setError(null);
    try {
      await projectRepository.updateFurniturePosition(projectId, furnitureItem);
    } catch (error) {
      setError((error as Error).message);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <ProjectContext.Provider
      value={{
        projects,
        isLoading,
        error,
        refreshProjects: loadProjects,
        createProject,
        updateProject,
        deleteProject,
        searchProjects,
        getProjectById,
        getProjectFurniture,
        addFurnitureToProject,
        saveProjectFurniture,
        updateFurniturePosition,
      }}
    >
      {children}
    </ProjectContext.Provider>
  );
}

export function useProjectContext() {
  const context = useContext(ProjectContext);
  if (!context) {
    throw new Error("useProjectContext must be used within a ProjectProvider");
  }
  return context;
}
