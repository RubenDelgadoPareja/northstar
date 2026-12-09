import type { LoginRequest, LoginResponse } from '../entities';
import type { AuthRepository } from '../repositories/auth.repository';

/** Authenticates against the API and returns a session token. */
export class LoginUseCase {
  constructor(private readonly auth: AuthRepository) {}

  execute(input: LoginRequest): Promise<LoginResponse> {
    return this.auth.login(input);
  }
}
