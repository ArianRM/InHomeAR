import { User } from "../entities/User";

export interface AuthRepository {
  loginWithEmail(email: string, password: string): Promise<User>;
  registerWithEmail(
    name: string,
    email: string,
    password: string,
  ): Promise<User>;
  loginWithGoogle(): Promise<User>;
  logout(): Promise<void>;
  getCurrentUser(): Promise<User | null>;
}
