import { AuthRepository } from "../../repositories/AuthRepository";
import { User } from "../../entities/User";

export class RegisterUseCase {
  constructor(private authRepository: AuthRepository) {}

  async execute(name: string, email: string, password: string): Promise<User> {
    return await this.authRepository.registerWithEmail(name, email, password);
  }
}
