import { useProjectContext } from "../../app/providers/ProjectProvider";

export function useProjects() {
  return useProjectContext();
}
