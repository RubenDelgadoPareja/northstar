import type { LoginRequest, LoginResponse, User } from '../../domain/entities';
import type { AuthRepository } from '../../domain/repositories/auth.repository';
import type { ApiDataSource } from '../datasources/api.datasource';

export class ApiAuthRepository implements AuthRepository {
  constructor(private readonly dataSource: ApiDataSource) {}

  login(input: LoginRequest): Promise<LoginResponse> {
    return this.dataSource.login(input);
  }

  me(): Promise<User> {
    return this.dataSource.me();
  }
}
