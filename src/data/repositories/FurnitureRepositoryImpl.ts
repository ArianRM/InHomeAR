import { FurnitureRepository } from "../../domain/repositories/FurnitureRepository";
import { Furniture } from "../../domain/entities/Furniture";
import { FirebaseFurnitureDataSource } from "../datasources/remote/FirebaseFurnitureDataSource";
import { MockFurnitureDataSource } from "../datasources/local/MockFurnitureDataSource";

export class FurnitureRepositoryImpl implements FurnitureRepository {
  private remote = new FirebaseFurnitureDataSource();
  private mock = new MockFurnitureDataSource();

  async getFurniture(): Promise<Furniture[]> {
    try {
      const items = await this.remote.getFurniture();
      return items.length > 0 ? items : this.mock.getFurniture();
    } catch {
      return this.mock.getFurniture();
    }
  }

  async getFurnitureByCategory(category: string): Promise<Furniture[]> {
    try {
      return await this.remote.getFurnitureByCategory(category);
    } catch {
      return this.mock.getFurnitureByCategory(category);
    }
  }

  async getFurnitureById(furnitureId: string): Promise<Furniture | null> {
    try {
      return await this.remote.getFurnitureById(furnitureId);
    } catch {
      return this.mock.getFurnitureById(furnitureId);
    }
  }

  async getFavoriteFurniture(): Promise<Furniture[]> {
    try {
      return await this.remote.getFavoriteFurniture();
    } catch {
      return this.mock.getFavoriteFurniture();
    }
  }
}
