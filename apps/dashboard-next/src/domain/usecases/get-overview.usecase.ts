import type { Overview } from "../entities";
import type { MetricsRepository } from "../repositories/metrics.repository";

/** Loads the dashboard overview (KPIs, series, status breakdown). */
export class GetOverviewUseCase {
  constructor(private readonly metrics: MetricsRepository) {}

  execute(): Promise<Overview> {
    return this.metrics.overview();
  }
}
