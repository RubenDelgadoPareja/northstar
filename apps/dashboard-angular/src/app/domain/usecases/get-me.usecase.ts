import type { User } from '../entities';
import type { AuthRepository } from '../repositories/auth.repository';

/** Returns the current session's user (validates the stored token). */
export class GetMeUseCase {
  constructor(private readonly auth: AuthRepository) {}

  execute(): Promise<User> {
    return this.auth.me();
  }
}
