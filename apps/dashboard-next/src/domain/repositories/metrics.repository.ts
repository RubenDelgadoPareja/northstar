import type { Overview } from "../entities";

/** Contract the data layer must satisfy for metrics. */
export interface MetricsRepository {
  overview(): Promise<Overview>;
}
