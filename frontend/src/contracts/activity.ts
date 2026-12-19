import { z } from "zod"

export const activityKindSchema = z.enum(["stock", "order", "product"])

export const activityEventSchema = z.object({
  id: z.string().min(1),
  kind: activityKindSchema,
  message: z.string().min(1),
  createdAt: z.string().min(1),
})

export type ActivityEvent = z.infer<typeof activityEventSchema>
export type ActivityKind = z.infer<typeof activityKindSchema>
