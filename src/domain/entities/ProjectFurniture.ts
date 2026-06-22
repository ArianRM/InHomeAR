export interface ProjectFurniture {
  id: string;
  projectId: string;
  furnitureId: string;
  furnitureName: string;
  category: string;
  position: {
    x: number;
    y: number;
    z: number;
  };
  rotation: {
    x: number;
    y: number;
    z: number;
  };
  scale: {
    x: number;
    y: number;
    z: number;
  };
  isLocked: boolean;
  createdAt: string;
  updatedAt: string;
  modelUrl?: string;
}
