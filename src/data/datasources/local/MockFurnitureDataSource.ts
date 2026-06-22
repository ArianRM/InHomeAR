import { Furniture } from "../../../domain/entities/Furniture";

// Single local model — more items will come from Firebase
const furnitureCatalog: Furniture[] = [
  {
    id: "furniture_mesa",
    name: "Mesa",
    category: "Mesas",
    description: "Mesa de madera con diseño minimalista y acabado natural.",
    width: 1.2,
    height: 0.75,
    length: 0.8,
    thumbnailUrl: "local:furniture/mesa-thumbnail",
    modelUrl: "local:furniture/mesa.glb",
    isFavorite: true,
  },
];

export class MockFurnitureDataSource {
  async getFurniture(): Promise<Furniture[]> {
    return Promise.resolve([...furnitureCatalog]);
  }

  async getFurnitureByCategory(category: string): Promise<Furniture[]> {
    return Promise.resolve(
      furnitureCatalog.filter((item) => item.category === category),
    );
  }

  async getFurnitureById(furnitureId: string): Promise<Furniture | null> {
    return Promise.resolve(
      furnitureCatalog.find((item) => item.id === furnitureId) ?? null,
    );
  }

  async getFavoriteFurniture(): Promise<Furniture[]> {
    return Promise.resolve(furnitureCatalog.filter((item) => item.isFavorite));
  }
}
