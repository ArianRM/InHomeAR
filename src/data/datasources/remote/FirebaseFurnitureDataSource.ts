import { collection, getDocs } from "firebase/firestore";
import { db } from "../../../infrastructure/firebase/firebaseApp";
import { Furniture } from "../../../domain/entities/Furniture";

export class FirebaseFurnitureDataSource {
  async getFurniture(): Promise<Furniture[]> {
    const snap = await getDocs(collection(db, "models"));
    return snap.docs.map((d) => this._map(d));
  }

  async getFurnitureByCategory(category: string): Promise<Furniture[]> {
    const all = await this.getFurniture();
    return all.filter((item) => item.category === category);
  }

  async getFurnitureById(id: string): Promise<Furniture | null> {
    const all = await this.getFurniture();
    return all.find((item) => item.id === id) ?? null;
  }

  async getFavoriteFurniture(): Promise<Furniture[]> {
    const all = await this.getFurniture();
    return all.filter((item) => item.isFavorite);
  }

  // Real Firestore schema (models collection):
  //   fileUrl     → full HTTPS URL to the .glb file (already resolved)
  //   thumbnail   → full HTTPS URL to the thumbnail image
  //   name, category, description, width, height, depth
  //   favoriteBy  → array of user UIDs
  //   status, style, tags, color, material, format, ...
  private _map(doc: any): Furniture {
    const data = doc.data();
    return {
      id:           doc.id,
      name:         data.name         ?? "Sin nombre",
      category:     data.category     ?? "General",
      description:  data.description  ?? "",
      width:        data.width        ?? 0,
      height:       data.height       ?? 0,
      length:       data.depth        ?? 0,
      modelUrl:     data.fileUrl      ?? undefined,
      thumbnailUrl: data.thumbnail    ?? undefined,
      isFavorite:   Array.isArray(data.favoriteBy) && data.favoriteBy.length > 0,
    };
  }
}
