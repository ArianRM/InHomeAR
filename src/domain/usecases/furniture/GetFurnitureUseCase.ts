import { FurnitureRepository } from "../../repositories/FurnitureRepository";
import { Furniture } from "../../entities/Furniture";

export class GetFurnitureUseCase {
  constructor(private furnitureRepository: FurnitureRepository) {}

  async execute(): Promise<Furniture[]> {
    return await this.furnitureRepository.getFurniture();
  }
}
