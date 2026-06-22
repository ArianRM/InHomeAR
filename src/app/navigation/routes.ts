export const ROUTES = {
  // Root stacks
  AUTH_STACK: "Auth",
  MAIN_STACK: "Main",

  // Auth
  LOGIN: "Login",
  REGISTER: "Register",

  // Main
  HOME: "Home",
  PROJECTS: "Projects",
  CREATE_PROJECT: "CreateProject",
  EDIT_PROJECT: "EditProject",
  PROJECT_DETAIL: "ProjectDetail",
  FURNITURE_CATALOG: "FurnitureCatalog",
  AR_PROJECT_VIEWER: "ARProjectViewer",
  AR_PLACEHOLDER: "ARPlaceholder",
  PROFILE: "Profile",

  // Splash
  SPLASH: "Splash",
} as const;

export type RouteName = (typeof ROUTES)[keyof typeof ROUTES];
