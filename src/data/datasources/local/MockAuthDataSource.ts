import { User } from "../../../domain/entities/User";
import { generateId } from "../../../shared/utils/idGenerator";

const initialUser: User = {
  id: "user_001",
  name: "Valentina Torres",
  email: "valentina@inhomear.com",
  photoUrl: undefined,
  defaultStyle: "Moderno",
  unit: "meters",
};

let authenticatedUser: User | null = null;
const users: User[] = [initialUser];

export class MockAuthDataSource {
  async loginWithEmail(email: string, password: string): Promise<User> {
    const user = users.find(
      (item) => item.email.toLowerCase() === email.toLowerCase(),
    );
    if (!user) {
      throw new Error("Email o contraseña incorrectos.");
    }
    authenticatedUser = user;
    return Promise.resolve(user);
  }

  async registerWithEmail(
    name: string,
    email: string,
    password: string,
  ): Promise<User> {
    const existing = users.find(
      (item) => item.email.toLowerCase() === email.toLowerCase(),
    );
    if (existing) {
      throw new Error("Ya existe un usuario con ese email.");
    }
    const newUser: User = {
      id: generateId("user"),
      name,
      email,
      photoUrl: undefined,
      defaultStyle: "Moderno",
      unit: "meters",
    };
    users.push(newUser);
    authenticatedUser = newUser;
    return Promise.resolve(newUser);
  }

  async loginWithGoogle(): Promise<User> {
    authenticatedUser = initialUser;
    return Promise.resolve(initialUser);
  }

  async logout(): Promise<void> {
    authenticatedUser = null;
    return Promise.resolve();
  }

  async getCurrentUser(): Promise<User | null> {
    return Promise.resolve(authenticatedUser);
  }
}
