import { z } from "zod"

export const skuPattern = /^[A-Z0-9][A-Z0-9_-]{0,63}$/

export const idSchema = z.int().positive()
export const skuSchema = z.string().regex(skuPattern)
export const timestampSchema = z.iso.datetime()
export const moneySchema = z.int().nonnegative().max(1_000_000_000_000)
export const qtySchema = z.int().positive().max(1_000_000)
export const stockQtySchema = z.int().nonnegative()

export type EntityId = z.infer<typeof idSchema>
export type Sku = z.infer<typeof skuSchema>
export type Timestamp = z.infer<typeof timestampSchema>
export type Money = z.infer<typeof moneySchema>
