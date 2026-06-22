import {
  collection,
  doc,
  getDocs,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  writeBatch,
} from "firebase/firestore";
import { db } from "../../../infrastructure/firebase/firebaseApp";
import { Project } from "../../../domain/entities/Project";
import { ProjectFurniture } from "../../../domain/entities/ProjectFurniture";

const PROJECTS = "projects";
const FURNITURE = "furniture";

export class FirebaseProjectDataSource {
  async createProject(project: Project): Promise<Project> {
    const { id: _ignored, ...data } = project;
    const payload = {
      ...data,
      furnitureCount: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const ref = await addDoc(collection(db, PROJECTS), payload);
    return { ...payload, id: ref.id };
  }

  async getProjectsByUser(userId: string): Promise<Project[]> {
    const q = query(collection(db, PROJECTS), where("userId", "==", userId));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...d.data() } as Project));
  }

  async getProjectById(projectId: string): Promise<Project | null> {
    const snap = await getDoc(doc(db, PROJECTS, projectId));
    if (!snap.exists()) return null;
    return { id: snap.id, ...snap.data() } as Project;
  }

  async updateProject(project: Project): Promise<Project> {
    const { id, ...data } = project;
    const updated = { ...data, updatedAt: new Date().toISOString() };
    await updateDoc(doc(db, PROJECTS, id), updated);
    return { ...updated, id };
  }

  async deleteProject(projectId: string): Promise<void> {
    const furnitureSnap = await getDocs(
      collection(db, PROJECTS, projectId, FURNITURE),
    );
    const batch = writeBatch(db);
    furnitureSnap.docs.forEach((d) => batch.delete(d.ref));
    batch.delete(doc(db, PROJECTS, projectId));
    await batch.commit();
  }

  async searchProjects(userId: string, searchQuery: string): Promise<Project[]> {
    const all = await this.getProjectsByUser(userId);
    const term = searchQuery.trim().toLowerCase();
    return all.filter((p) => p.name.toLowerCase().includes(term));
  }

  async getProjectFurniture(projectId: string): Promise<ProjectFurniture[]> {
    const snap = await getDocs(
      collection(db, PROJECTS, projectId, FURNITURE),
    );
    return snap.docs.map((d) => ({ ...d.data(), id: d.id } as ProjectFurniture));
  }

  async saveProjectFurniture(
    projectId: string,
    items: ProjectFurniture[],
  ): Promise<void> {
    const existing = await getDocs(
      collection(db, PROJECTS, projectId, FURNITURE),
    );
    const batch = writeBatch(db);
    existing.docs.forEach((d) => batch.delete(d.ref));

    const now = new Date().toISOString();
    items.forEach((item) => {
      const { id, ...data } = item;
      const ref = id
        ? doc(db, PROJECTS, projectId, FURNITURE, id)
        : doc(collection(db, PROJECTS, projectId, FURNITURE));
      batch.set(ref, { ...data, updatedAt: now });
    });

    batch.update(doc(db, PROJECTS, projectId), {
      furnitureCount: items.length,
      updatedAt: now,
    });
    await batch.commit();
  }

  async updateFurniturePosition(
    projectId: string,
    item: ProjectFurniture,
  ): Promise<void> {
    const { id, ...data } = item;
    await updateDoc(
      doc(db, PROJECTS, projectId, FURNITURE, id),
      { ...data, updatedAt: new Date().toISOString() },
    );
  }

  async addFurnitureToProject(
    projectId: string,
    furnitureId: string,
  ): Promise<ProjectFurniture> {
    const now = new Date().toISOString();
    const newItem: Omit<ProjectFurniture, "id"> = {
      projectId,
      furnitureId,
      furnitureName: "Mobiliario",
      category: "Decoración",
      position: { x: 0, y: 0, z: 0 },
      rotation: { x: 0, y: 0, z: 0 },
      scale:    { x: 1, y: 1, z: 1 },
      isLocked: false,
      createdAt: now,
      updatedAt: now,
    };
    const ref = await addDoc(
      collection(db, PROJECTS, projectId, FURNITURE),
      newItem,
    );
    // Increment furnitureCount
    const projSnap = await getDoc(doc(db, PROJECTS, projectId));
    if (projSnap.exists()) {
      const count = (projSnap.data().furnitureCount ?? 0) + 1;
      await updateDoc(doc(db, PROJECTS, projectId), {
        furnitureCount: count,
        updatedAt: now,
      });
    }
    return { ...newItem, id: ref.id };
  }
}
