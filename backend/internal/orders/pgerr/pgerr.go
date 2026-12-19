package pgerr

import (
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgconn"
	"iqz-technical-test/internal/httpapi"
)

const (
	checkViolation = "23514"
	stockCheck     = "products_stock_check"
	deadlock       = "40P01"
	serialization  = "40001"
)

// IsNoRows reports a missing sqlc row.
func IsNoRows(err error) bool {
	return errors.Is(err, pgx.ErrNoRows)
}

// IsRetryable reports a deadlock or serialization failure.
func IsRetryable(err error) bool {
	var pgErr *pgconn.PgError
	if !errors.As(err, &pgErr) {
		return false
	}
	return pgErr.Code == deadlock || pgErr.Code == serialization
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
