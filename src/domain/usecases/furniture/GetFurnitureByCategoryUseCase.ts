import { FurnitureRepository } from "../../repositories/FurnitureRepository";
import { Furniture } from "../../entities/Furniture";

export class GetFurnitureByCategoryUseCase {
  constructor(private furnitureRepository: FurnitureRepository) {}

  async execute(category: string): Promise<Furniture[]> {
    return await this.furnitureRepository.getFurnitureByCategory(category);
  }
}
