import { z } from "zod";

export const customerStatusSchema = z.enum(["active", "churned", "trial"]);
export type CustomerStatus = z.infer<typeof customerStatusSchema>;

export const customerSchema = z.object({
  id: z.uuid(),
  company: z.string().min(1),
  contactName: z.string().min(1),
  email: z.email(),
  country: z.string().min(2),
  status: customerStatusSchema,
  mrr: z.number().int().min(0),
  createdAt: z.iso.datetime(),
});
export type Customer = z.infer<typeof customerSchema>;

/** Payload for creating a customer. `status` and `mrr` default to trial/0. */
export const customerInputSchema = z.object({
  company: z.string().min(1).max(80),
  contactName: z.string().min(1).max(80),
  email: z.email(),
  country: z.string().min(2).max(56),
  status: customerStatusSchema.default("trial"),
  mrr: z.number().int().min(0).max(1_000_000).default(0),
});
export type CustomerInput = z.infer<typeof customerInputSchema>;

/** Payload for partially updating a customer. */
export const customerUpdateSchema = customerInputSchema.partial();
export type CustomerUpdate = z.infer<typeof customerUpdateSchema>;

/** Query params for the customers list. Mirrors what the server accepts. */
export const customersQuerySchema = z.object({
  query: z.string().trim().max(80).optional(),
  status: customerStatusSchema.optional(),
  sort: z.enum(["company", "mrr", "createdAt"]).default("mrr"),
  order: z.enum(["asc", "desc"]).default("desc"),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});
export type CustomersQuery = z.infer<typeof customersQuerySchema>;
