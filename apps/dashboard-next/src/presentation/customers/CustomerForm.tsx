"use client";

import { useForm } from "react-hook-form";
import type { Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { customerInputSchema } from "@northstar/api-client";

import type { CustomerInput } from "@/domain/entities";

type FormValues = {
  company: string;
  contactName: string;
  email: string;
  country: string;
  status: "active" | "churned" | "trial";
  mrr: number;
};

/** Real (not CSS-capitalized) labels — accessible names must be honest. */
const LABELS: Record<keyof FormValues, string> = {
  company: "Company",
  contactName: "Contact name",
  email: "Email",
  country: "Country",
  status: "Status",
  mrr: "MRR (USD)",
};

/** The form's resolved values (what a successful submit hands back). */
export type CustomerFormValues = FormValues;

/**
 * Validation is the API's own contract schema (`customerInputSchema`), so the
 * form can never produce a payload the server would reject. The cast handles
 * the input/output type split that the schema's `.default()`s create.
 */
const resolver: Resolver<FormValues> = zodResolver(customerInputSchema) as Resolver<FormValues>;

export interface CustomerFormProps {
  defaultValues: FormValues;
  submitLabel: string;
  pending: boolean;
  serverError: string | null;
  onSubmit: (values: CustomerInput) => Promise<void>;
}

export function CustomerForm({
  defaultValues,
  submitLabel,
  pending,
  serverError,
  onSubmit,
}: CustomerFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({
    defaultValues,
    resolver,
  });

  const fields: Array<keyof FormValues> = ["company", "contactName", "email", "country"];

  return (
    <form
      onSubmit={handleSubmit(async (values) => {
        await onSubmit(values);
      })}
      noValidate
      className="space-y-4"
    >
      {fields.map((field) => (
        <div key={field}>
          <label htmlFor={field} className="block text-sm font-medium">
            {LABELS[field]}
          </label>
          <input
            id={field}
            type={field === "email" ? "email" : "text"}
            {...register(field)}
            aria-invalid={errors[field] ? true : undefined}
            aria-describedby={errors[field] ? `${field}-error` : undefined}
            className={`mt-1 w-full rounded-md border bg-surface px-3 py-2 text-sm ${
              errors[field] ? "border-danger" : "border-border"
            }`}
          />
          {errors[field] ? (
            <p id={`${field}-error`} className="mt-1 text-sm text-danger">
              {errors[field].message}
            </p>
          ) : null}
        </div>
      ))}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="status" className="block text-sm font-medium">
            Status
          </label>
          <select
            id="status"
            {...register("status")}
            className="mt-1 w-full rounded-md border border-border bg-surface px-3 py-2 text-sm"
          >
            <option value="trial">Trial</option>
            <option value="active">Active</option>
            <option value="churned">Churned</option>
          </select>
        </div>

        <div>
          <label htmlFor="mrr" className="block text-sm font-medium">
            MRR (USD)
          </label>
          <input
            id="mrr"
            type="number"
            min={0}
            step={1}
            {...register("mrr", { valueAsNumber: true })}
            aria-invalid={errors.mrr ? true : undefined}
            aria-describedby={errors.mrr ? "mrr-error" : undefined}
            className={`mt-1 w-full rounded-md border bg-surface px-3 py-2 text-sm tabular-nums ${
              errors.mrr ? "border-danger" : "border-border"
            }`}
          />
          {errors.mrr ? (
            <p id="mrr-error" className="mt-1 text-sm text-danger">
              {errors.mrr.message}
            </p>
          ) : null}
        </div>
      </div>

      {serverError ? (
        <p role="alert" className="text-sm text-danger">
          {serverError}
        </p>
      ) : null}

      <button
        type="submit"
        disabled={pending}
        className="w-full rounded-md bg-primary px-4 py-2 text-sm font-semibold text-on-primary hover:bg-primary-hover disabled:opacity-60"
      >
        {pending ? "Saving…" : submitLabel}
      </button>
    </form>
  );
}
