// Package httpapi writes StockFlow JSON errors and decodes /api request bodies.
package httpapi

import "net/http"

// Catalogue codes for the brief error envelope.
const (
	CodeInvalidJSON          = "INVALID_JSON"
	CodeValidationError      = "VALIDATION_ERROR"
	CodeNotFound             = "NOT_FOUND"
	CodeInternal             = "INTERNAL"
	CodeSKUAlreadyExists     = "SKU_ALREADY_EXISTS"
	CodeProductHasHistory    = "PRODUCT_HAS_HISTORY"
	CodeInsufficientStock    = "INSUFFICIENT_STOCK"
	CodeOrderAlreadyCanceled = "ORDER_ALREADY_CANCELLED"
	CodeIdempotencyKeyReused = "IDEMPOTENCY_KEY_REUSED"
)

// Detail codes used inside VALIDATION_ERROR.details.
const (
	DetailRequired            = "REQUIRED"
	DetailTooShort            = "TOO_SHORT"
	DetailTooLong             = "TOO_LONG"
	DetailInvalidSKU          = "INVALID_SKU"
	DetailMustBeInteger       = "MUST_BE_INTEGER"
	DetailMustBeNonNegative   = "MUST_BE_NON_NEGATIVE"
	DetailMustBePositive      = "MUST_BE_POSITIVE"
	DetailOutOfRange          = "OUT_OF_RANGE"
	DetailInvalidValue        = "INVALID_VALUE"
	DetailDuplicateSKUInOrder = "DUPLICATE_SKU_IN_ORDER"
	DetailNotAllowed          = "NOT_ALLOWED"
	DetailEmpty               = "EMPTY"
	DetailInvalidJSON         = "INVALID_JSON"
	DetailUnknownSKU          = "UNKNOWN_SKU"
	DetailProductInactive     = "PRODUCT_INACTIVE"
)

const (
	msgInvalidJSON      = "The request could not be read. Check the submitted data and try again."
	msgValidationFailed = "Some fields are invalid. Check the form and try again."
	msgNotFound         = "This item was not found."
	msgInternal         = "Something went wrong. Try again."
)

// Detail is one field-level failure in the error envelope.
type Detail struct {
	Field   string `json:"field"`
	Code    string `json:"code"`
	Message string `json:"message"`
}

// ShortItem is one insufficient-stock line for later 409 responses.
type ShortItem struct {
	SKU       string `json:"sku"`
	Requested int    `json:"requested"`
	Available int    `json:"available"`
}

// Body is the object nested under "error".
type Body struct {
	Code      string      `json:"code"`
	Message   string      `json:"message"`
	Details   []Detail    `json:"details,omitempty"`
	Available *int        `json:"available,omitempty"`
	SKU       string      `json:"sku,omitempty"`
	Items     []ShortItem `json:"items,omitempty"`
}

// Envelope is the StockFlow non-2xx JSON shape.
type Envelope struct {
	Error Body `json:"error"`
}

// Error is a handled API failure. Handlers write it and return.
type Error struct {
	Status  int
	Payload Envelope
}

func (e *Error) Error() string {
	if e == nil {
		return ""
	}
	return e.Payload.Error.Code + ": " + e.Payload.Error.Message
}

// InvalidJSON builds a 400 INVALID_JSON error.
func InvalidJSON(message string) *Error {
	if message == "" {
		message = msgInvalidJSON
	}
	return &Error{
		Status: http.StatusBadRequest,
		Payload: Envelope{Error: Body{
			Code:    CodeInvalidJSON,
			Message: message,
			Details: []Detail{{
				Field:   "body",
				Code:    DetailInvalidJSON,
				Message: message,
			}},
		}},
	}
}

// Validation builds a 400 VALIDATION_ERROR error.
func Validation(details []Detail) *Error {
	return &Error{
		Status: http.StatusBadRequest,
		Payload: Envelope{Error: Body{
			Code:    CodeValidationError,
			Message: msgValidationFailed,
			Details: details,
		}},
	}
}

// NotFound builds a 404 NOT_FOUND error.
func NotFound(message string) *Error {
	if message == "" {
		message = msgNotFound
	}
	return &Error{
		Status: http.StatusNotFound,
		Payload: Envelope{Error: Body{
			Code:    CodeNotFound,
			Message: message,
		}},
	}
}

// InternalError builds a 500 INTERNAL error. The message stays generic.
func InternalError() *Error {
	return &Error{
		Status: http.StatusInternalServerError,
		Payload: Envelope{Error: Body{
			Code:    CodeInternal,
			Message: msgInternal,
		}},
	}
}

// Conflict builds a 409 error with optional brief extras for later handlers.
func Conflict(code, message string, body Body) *Error {
	body.Code = code
	if message != "" {
		body.Message = message
	}
	return &Error{
		Status:  http.StatusConflict,
		Payload: Envelope{Error: body},
	}
}

// Unprocessable builds a 422 error for later idempotency handling.
func Unprocessable(code, message string) *Error {
	return &Error{
		Status: http.StatusUnprocessableEntity,
		Payload: Envelope{Error: Body{
			Code:    code,
			Message: message,
		}},
	}
}
