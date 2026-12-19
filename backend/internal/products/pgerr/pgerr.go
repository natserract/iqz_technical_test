package pgerr

import (
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"iqz-technical-test/internal/httpapi"
)

const (
	uniqueViolation     = "23505"
	foreignKeyViolation = "23503"
	checkViolation      = "23514"
	stockCheck          = "products_stock_check"
)

// IsNoRows reports a missing sqlc row.
func IsNoRows(err error) bool {
	return errors.Is(err, pgx.ErrNoRows)
}

// UniqueConstraint returns the unique constraint name when err is 23505.
func UniqueConstraint(err error) string {
	var pgErr *pgconn.PgError
	if !errors.As(err, &pgErr) || pgErr.Code != uniqueViolation {
		return ""
	}
	return pgErr.ConstraintName
}

// MapWriteError converts unique/FK failures to the brief envelope.
func MapWriteError(err error) *httpapi.Error {
	var pgErr *pgconn.PgError
	if !errors.As(err, &pgErr) {
		return nil
	}
	switch pgErr.Code {
	case uniqueViolation:
		return httpapi.Conflict(httpapi.CodeSKUAlreadyExists, "A product with this SKU already exists.", httpapi.Body{})
	case foreignKeyViolation:
		return httpapi.Conflict(httpapi.CodeProductHasHistory, "This product cannot be deleted because it has stock or order history.", httpapi.Body{})
	default:
		return nil
	}
}

// MapStockWriteError converts a stock check failure to INSUFFICIENT_STOCK.
func MapStockWriteError(err error) *httpapi.Error {
	var pgErr *pgconn.PgError
	if !errors.As(err, &pgErr) {
		return nil
	}
	if pgErr.Code == checkViolation && pgErr.ConstraintName == stockCheck {
		return httpapi.Conflict(
			httpapi.CodeInsufficientStock,
			"There is not enough stock for this request.",
			httpapi.Body{},
		)
	}
	return nil
}
