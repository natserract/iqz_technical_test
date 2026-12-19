import { z } from "zod"

export const healthSchema = z.object({
  status: z.literal("ok"),
  version: z.int(),
})

export type Health = z.infer<typeof healthSchema>
