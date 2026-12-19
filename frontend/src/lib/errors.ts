import {
  errorCodeSchema,
  type ApiErrorBody,
  type ErrorCode,
  type ErrorDetail,
} from "@/contracts"

export class ApiRequestError extends Error {
  readonly status: number
  readonly body: ApiErrorBody

  constructor(status: number, body: ApiErrorBody) {
    super(readableApiError(body))
    this.name = "ApiRequestError"
    this.status = status
    this.body = body
  }
}

export function isApiRequestError(caught: unknown): caught is ApiRequestError {
  return caught instanceof ApiRequestError
}

const ERROR_MESSAGES: Record<ErrorCode, string> = {
  INVALID_JSON: "The request could not be read. Check the submitted data and try again.",
  VALIDATION_ERROR: "Some fields are invalid. Check the form and try again.",
  NOT_FOUND: "This item was not found.",
  INTERNAL: "Something went wrong. Try again.",
  SKU_ALREADY_EXISTS: "A product with this SKU already exists.",
  PRODUCT_HAS_HISTORY:
    "This product cannot be deleted because it has stock or order history.",
  INSUFFICIENT_STOCK: "There is not enough stock for this request.",
  ORDER_ALREADY_CANCELLED: "This order is already cancelled.",
  IDEMPOTENCY_KEY_REUSED: "This request was already submitted with different data.",
}

const FIELD_LABELS: Record<string, string> = {
  name: "Name",
  price: "Price",
  description: "Description",
  is_active: "Active status",
  sku: "SKU",
  stock: "Stock",
  qty: "Quantity",
  type: "Type",
  note: "Note",
  customer: "Customer",
  items: "Items",
  id: "ID",
  date: "Date",
  body: "Request",
}

export function readableApiError(error: ApiErrorBody): string {
  if (error.details && error.details.length > 0) {
    return error.details.map(readableDetail).join(" ")
  }
  if (error.code === "INSUFFICIENT_STOCK" && error.available != null) {
    return `There is not enough stock for this request. Available: ${error.available}.`
  }
  return ERROR_MESSAGES[error.code]
}

export function readableErrorMessage(message: string | undefined, fallback: string): string {
  const trimmed = message?.trim() ?? ""
  if (trimmed === "") {
    return fallback
  }

  const prefixed = trimmed.match(/^([A-Z][A-Z0-9_]+):\s*(.*)$/)
  if (prefixed) {
    const code = prefixed[1]
    if (isErrorCode(code)) {
      return ERROR_MESSAGES[code]
    }
    const rest = prefixed[2]?.trim() ?? ""
    return rest === "" ? fallback : sentenceCase(rest)
  }

  return sentenceCase(trimmed)
}

export function readableCaughtError(caught: unknown, fallback: string): string {
  if (caught instanceof ApiRequestError) {
    return caught.message
  }
  if (caught instanceof Error) {
    return readableErrorMessage(caught.message, fallback)
  }
  return fallback
}

function readableDetail(detail: ErrorDetail): string {
  const label = fieldLabel(detail.field)
  switch (detail.code) {
    case "REQUIRED":
      return `${label} is required.`
    case "TOO_SHORT":
      return `${label} is too short.`
    case "TOO_LONG":
      return `${label} is too long.`
    case "INVALID_SKU":
      return "SKU format is invalid."
    case "MUST_BE_INTEGER":
      return `${label} must be a whole number.`
    case "MUST_BE_NON_NEGATIVE":
      return `${label} cannot be negative.`
    case "MUST_BE_POSITIVE":
      return `${label} must be greater than 0.`
    case "OUT_OF_RANGE":
      return `${label} is out of range.`
    case "DUPLICATE_SKU_IN_ORDER":
      return "The same SKU cannot appear twice in one order."
    case "NOT_ALLOWED":
      return readableNotAllowed(detail.field)
    case "EMPTY":
      return `${label} must not be empty.`
    case "INVALID_JSON":
      return ERROR_MESSAGES.INVALID_JSON
    case "UNKNOWN_SKU":
      return "One of the SKUs was not found."
    case "PRODUCT_INACTIVE":
      return "This product is inactive."
    case "INVALID_VALUE":
      return sentenceCase(detail.message)
    default: {
      const exhaustive: never = detail.code
      return exhaustive
    }
  }
}

function readableNotAllowed(field: string): string {
  if (field === "sku") {
    return "SKU is generated automatically and cannot be set."
  }
  if (field === "stock") {
    return "Stock cannot be changed from this form."
  }
  return `${fieldLabel(field)} cannot be set here.`
}

function fieldLabel(field: string): string {
  const nested = field.split(".").at(-1) ?? field
  return FIELD_LABELS[nested] ?? sentenceCase(nested.replaceAll("_", " "))
}

function isErrorCode(value: string): value is ErrorCode {
  return errorCodeSchema.safeParse(value).success
}

function sentenceCase(value: string): string {
  if (value.length === 0) {
    return value
  }
  return value.charAt(0).toUpperCase() + value.slice(1)
}
