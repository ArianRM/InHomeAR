import { useEffect, useState } from "react";
import { Furniture } from "../../domain/entities/Furniture";
import { FurnitureRepositoryImpl } from "../../data/repositories/FurnitureRepositoryImpl";

const furnitureRepository = new FurnitureRepositoryImpl();

export function useFurniture() {
  const [items, setItems] = useState<Furniture[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadFurniture = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await furnitureRepository.getFurniture();
      setItems(data);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadFurniture();
  }, []);

  const getByCategory = async (category: string) => {
    setIsLoading(true);
    setError(null);
    try {
      return await furnitureRepository.getFurnitureByCategory(category);
    } catch (error) {
      setError((error as Error).message);
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  return {
    items,
    isLoading,
    error,
    refresh: loadFurniture,
    getByCategory,
  };
}
