import { z } from "zod"

export const pageMetaSchema = z.object({
  currentPage: z.number().int(),
  prevPage: z.number().int().nullable(),
  nextPage: z.number().int().nullable(),
  totalPages: z.number().int(),
  totalCount: z.number().int(),
})

export const errorResponseSchema = z.object({
  code: z.string(),
  status: z.number().int(),
  message: z.string(),
  data: z.string().optional(),
})

export function okResponseSchema<T extends z.ZodType>(data: T) {
  return z.object({
    code: z.string(),
    status: z.number().int(),
    message: z.string().optional(),
    data,
  })
}

export function paginatedResponseSchema<T extends z.ZodType>(item: T) {
  return z.object({
    code: z.string(),
    status: z.number().int(),
    message: z.string().optional(),
    data: z.array(item),
    meta: pageMetaSchema,
  })
}

export type PageMeta = z.infer<typeof pageMetaSchema>
export type ErrorResponse = z.infer<typeof errorResponseSchema>
