package commands

import (
	"crypto/sha256"
	"encoding/hex"
	"encoding/json"
	"sort"
	"unicode/utf8"

	"github.com/go-playground/validator/v10"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/orders/features/create_order/v1/dtos"
	"iqz-technical-test/internal/common/validate"
)

const (
	minIdempotencyKeyLen = 1
	maxIdempotencyKeyLen = 255
)

// OrderItem is one canonical order line.
type OrderItem struct {
	SKU string
	Qty int
}

// CreateOrder is the canonical create-order command.
type CreateOrder struct {
	Customer       string
	Items          []OrderItem
	IdempotencyKey string
}

// NewCreateOrder maps a validated request DTO onto a command.
func NewCreateOrder(dto *dtos.CreateOrderRequestDTO) *CreateOrder {
	items := make([]OrderItem, 0, len(dto.Items))
	for _, item := range dto.Items {
		items = append(items, OrderItem{
			SKU: *item.SKU,
			Qty: *item.Qty,
		})
	}
	return &CreateOrder{
		Customer: *dto.Customer,
		Items:    items,
	}
}

// Parse decodes, normalizes, validates, and maps an order body.
func Parse(v *validator.Validate, body []byte) (*CreateOrder, *httpapi.Error) {
	req := &dtos.CreateOrderRequestDTO{}
	if err := httpapi.DecodeJSON(body, req); err != nil {
		return nil, err
	}
	req.Normalize()
	if err := validate.Check(v, req); err != nil {
		return nil, err
	}
	return NewCreateOrder(req), nil
}

// ParseIdempotencyKey validates the optional Idempotency-Key header.
func ParseIdempotencyKey(raw string, present bool) (string, *httpapi.Error) {
	if !present {
		return "", nil
	}
	n := utf8.RuneCountInString(raw)
	if n < minIdempotencyKeyLen {
		return "", httpapi.Validation([]httpapi.Detail{{
			Field:   "Idempotency-Key",
			Code:    httpapi.DetailEmpty,
			Message: "Idempotency-Key must be 1 to 255 characters.",
		}})
	}
	if n > maxIdempotencyKeyLen {
		return "", httpapi.Validation([]httpapi.Detail{{
			Field:   "Idempotency-Key",
			Code:    httpapi.DetailTooLong,
			Message: "Idempotency-Key must be 1 to 255 characters.",
		}})
	}
	return raw, nil
}

type canonicalItem struct {
	SKU string `json:"sku"`
	Qty int    `json:"qty"`
}

type canonicalOrder struct {
	Customer string          `json:"customer"`
	Items    []canonicalItem `json:"items"`
}

func requestHash(cmd *CreateOrder) (string, error) {
	items := make([]canonicalItem, 0, len(cmd.Items))
	for _, item := range cmd.Items {
		items = append(items, canonicalItem{SKU: item.SKU, Qty: item.Qty})
	}
	sort.Slice(items, func(i, j int) bool {
		return items[i].SKU < items[j].SKU
	})
	encoded, err := json.Marshal(canonicalOrder{
		Customer: cmd.Customer,
		Items:    items,
	})
	if err != nil {
		return "", err
	}
	sum := sha256.Sum256(encoded)
	return hex.EncodeToString(sum[:]), nil
}
