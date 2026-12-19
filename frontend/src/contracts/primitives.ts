import { z } from "zod"

export const skuPattern = /^[A-Z0-9][A-Z0-9_-]{0,63}$/
export const typeIdPattern = /^(prd|ord|oit|mov)_[0-7][0-9a-hjkmnp-tv-z]{25}$/

export const idSchema = z.string().regex(typeIdPattern)
export const skuSchema = z.string().regex(skuPattern)
export const timestampSchema = z.iso.datetime()
export const moneySchema = z.int().nonnegative().max(1_000_000_000_000)
export const productPriceSchema = z
  .int({ error: "Price must be a whole number" })
  .positive({ error: "Price must be greater than 0" })
  .max(1_000_000_000_000, { error: "Price is out of range" })
export const qtySchema = z.int().positive().max(1_000_000)
export const stockQtySchema = z.int().nonnegative()

export type EntityId = z.infer<typeof idSchema>
export type Sku = z.infer<typeof skuSchema>
export type Timestamp = z.infer<typeof timestampSchema>
export type Money = z.infer<typeof moneySchema>
export type ProductPrice = z.infer<typeof productPriceSchema>
