package dto

import (
	"time"

	"github.com/jackc/pgx/v5/pgtype"
)

// ProductResponse is the unwrapped StockFlow product JSON.
type ProductResponse struct {
	ID             string  `json:"id"`
	SKU            string  `json:"sku"`
	Name           string  `json:"name"`
	Description    *string `json:"description"`
	Price          int64   `json:"price"`
	Stock          int32   `json:"stock"`
	IsActive       bool    `json:"is_active"`
	CreatedAt      string  `json:"created_at"`
	LastMovementAt *string `json:"last_movement_at"`
}

// ProductListResponse is GET /api/products.
type ProductListResponse struct {
	Data  []ProductResponse `json:"data"`
	Page  int               `json:"page"`
	Limit int               `json:"limit"`
	Total int64             `json:"total"`
}

// MapProduct builds the brief product JSON from sqlc columns.
func MapProduct(
	id string,
	sku, name string,
	description pgtype.Text,
	price int64,
	stock int32,
	isActive bool,
	createdAt pgtype.Timestamptz,
	lastMovementAt any,
) ProductResponse {
	return ProductResponse{
		ID:             id,
		SKU:            sku,
		Name:           name,
		Description:    textPtr(description),
		Price:          price,
		Stock:          stock,
		IsActive:       isActive,
		CreatedAt:      formatTime(createdAt),
		LastMovementAt: formatOptionalTime(lastMovementAt),
	}
}

func textPtr(value pgtype.Text) *string {
	if !value.Valid {
		return nil
	}
	s := value.String
	return &s
}

func formatTime(value pgtype.Timestamptz) string {
	if !value.Valid {
		return ""
	}
	return value.Time.UTC().Format(time.RFC3339)
}

func formatOptionalTime(value any) *string {
	switch typed := value.(type) {
	case nil:
		return nil
	case time.Time:
		if typed.IsZero() {
			return nil
		}
		s := typed.UTC().Format(time.RFC3339)
		return &s
	case *time.Time:
		if typed == nil || typed.IsZero() {
			return nil
		}
		s := typed.UTC().Format(time.RFC3339)
		return &s
	case pgtype.Timestamptz:
		if !typed.Valid {
			return nil
		}
		s := typed.Time.UTC().Format(time.RFC3339)
		return &s
	default:
		return nil
	}
}
