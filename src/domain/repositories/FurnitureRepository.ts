import { Furniture } from "../entities/Furniture";

export interface FurnitureRepository {
  getFurniture(): Promise<Furniture[]>;
  getFurnitureByCategory(category: string): Promise<Furniture[]>;
  getFurnitureById(furnitureId: string): Promise<Furniture | null>;
  getFavoriteFurniture(userId: string): Promise<Furniture[]>;
}
