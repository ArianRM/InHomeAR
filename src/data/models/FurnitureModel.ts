export interface FurnitureModel {
  id: string;
  name: string;
  category: string;
  description: string;
  width: number;
  height: number;
  length: number;
  modelUrl?: string;
  thumbnailUrl?: string;
  isFavorite?: boolean;
}
