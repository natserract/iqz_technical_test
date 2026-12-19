import { z } from "zod"

export const searchArgsSchema = z.object({
  query: z.string().optional(),
})

export type SearchArgs = z.infer<typeof searchArgsSchema>
