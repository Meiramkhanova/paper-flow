import { z } from "zod";
import { submissionStatusSchema } from "./common";

const pageSchema = z.coerce.number().int().positive().default(1);
const limitSchema = z.coerce.number().int().min(1).max(50).default(9);
const orderSchema = z.enum(["asc", "desc"]).default("asc");
const searchSchema = z.string().trim().optional();
const boolSchema = z
  .enum(["true", "false"])
  .optional()
  .transform((v) => v === "true");

export const journalsListQuerySchema = z.object({
  q: searchSchema,
  subjectArea: z.string().trim().optional(),
  sort: z.enum(["id", "name", "publisher", "createdAt"]).default("id"),
  order: orderSchema,
  page: pageSchema,
  limit: limitSchema,
});

export const manuscriptsListQuerySchema = z.object({
  q: searchSchema,
  language: z.string().trim().optional(),
  mine: boolSchema,
  sort: z.enum(["id", "title", "language", "createdAt"]).default("id"),
  order: orderSchema,
  page: pageSchema,
  limit: limitSchema,
});

export const submissionsListQuerySchema = z.object({
  q: searchSchema,
  status: submissionStatusSchema.optional(),
  journalId: z.coerce.number().int().positive().optional(),
  manuscriptId: z.coerce.number().int().positive().optional(),
  mine: boolSchema,
  sort: z
    .enum(["id", "status", "submittedAt", "createdAt"])
    .default("submittedAt"),
  order: z.enum(["asc", "desc"]).default("desc"),
  page: pageSchema,
  limit: limitSchema,
});

export type JournalsListQuery = z.infer<typeof journalsListQuerySchema>;
export type ManuscriptsListQuery = z.infer<typeof manuscriptsListQuerySchema>;
export type SubmissionsListQuery = z.infer<typeof submissionsListQuerySchema>;
