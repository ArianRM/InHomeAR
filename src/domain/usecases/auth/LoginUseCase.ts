import { AuthRepository } from "../../repositories/AuthRepository";
import { User } from "../../entities/User";

export class LoginUseCase {
  constructor(private authRepository: AuthRepository) {}

  async execute(email: string, password: string): Promise<User> {
    return await this.authRepository.loginWithEmail(email, password);
  }
}
