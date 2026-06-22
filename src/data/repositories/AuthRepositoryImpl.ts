import { AuthRepository } from "../../domain/repositories/AuthRepository";
import { User } from "../../domain/entities/User";
import { FirebaseAuthDataSource } from "../datasources/remote/FirebaseAuthDataSource";

export class AuthRepositoryImpl implements AuthRepository {
  private remote = new FirebaseAuthDataSource();

  async loginWithEmail(email: string, password: string): Promise<User> {
    return this.remote.loginWithEmail(email, password);
  }

  async registerWithEmail(name: string, email: string, password: string): Promise<User> {
    return this.remote.registerWithEmail(name, email, password);
  }

  async loginWithGoogle(): Promise<User> {
    return this.remote.loginWithGoogle();
  }

  async logout(): Promise<void> {
    return this.remote.logout();
  }

  async getCurrentUser(): Promise<User | null> {
    return this.remote.getCurrentUser();
  }
}
