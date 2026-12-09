import type { LoginRequest, LoginResponse, User } from '../entities';

/** Contract the data layer must satisfy for authentication. */
export interface AuthRepository {
  login(input: LoginRequest): Promise<LoginResponse>;
  me(): Promise<User>;
}
