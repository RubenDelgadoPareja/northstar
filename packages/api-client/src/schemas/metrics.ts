import { z } from "zod";

import { customerStatusSchema } from "./customer";

export const kpiSchema = z.object({
  mrr: z.number().int().min(0),
  activeCustomers: z.number().int().min(0),
  churnRate: z.number().min(0).max(1),
  newThisMonth: z.number().int().min(0),
});
export type Kpi = z.infer<typeof kpiSchema>;

export const seriesPointSchema = z.object({
  /** Calendar month, e.g. "2026-11". */
  month: z.string().regex(/^\d{4}-\d{2}$/),
  revenue: z.number().int().min(0),
  newCustomers: z.number().int().min(0),
  churned: z.number().int().min(0),
});
export type SeriesPoint = z.infer<typeof seriesPointSchema>;

export const overviewSchema = z.object({
  kpis: kpiSchema,
  revenueSeries: z.array(seriesPointSchema),
  statusBreakdown: z.array(
    z.object({
      status: customerStatusSchema,
      count: z.number().int().min(0),
    }),
  ),
});
export type Overview = z.infer<typeof overviewSchema>;
