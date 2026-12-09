import type { Overview } from "../../domain/entities";
import type { MetricsRepository } from "../../domain/repositories/metrics.repository";
import type { ApiDataSource } from "../datasources/api.datasource";

export class ApiMetricsRepository implements MetricsRepository {
  constructor(private readonly dataSource: ApiDataSource) {}

  overview(): Promise<Overview> {
    return this.dataSource.overview();
  }
}
