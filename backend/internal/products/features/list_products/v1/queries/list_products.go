package queries

import (
	"strconv"
	"strings"

	"github.com/cloudwego/hertz/pkg/app"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/products/features/list_products/v1/dtos"
)

const (
	defaultPage  = 1
	defaultLimit = 20
	maxLimit     = 100
)

// ListProducts is the canonical list-products query.
type ListProducts struct {
	Search   *string
	Page     int
	Limit    int
	IsActive *bool
	LowStock bool
}

// Parse reads and validates GET /api/products query params.
func Parse(c *app.RequestContext) (*ListProducts, *httpapi.Error) {
	dto := dtos.ListProductsQueryDTO{
		Page:   defaultPage,
		Limit:  defaultLimit,
		Status: "all",
	}
	var details []httpapi.Detail

	if raw := strings.TrimSpace(string(c.Query("search"))); raw != "" {
		dto.Search = raw
	}

	if raw := strings.TrimSpace(string(c.Query("page"))); raw != "" {
		page, err := strconv.Atoi(raw)
		if err != nil {
			details = append(details, invalid("page", httpapi.DetailMustBeInteger, "page must be an integer"))
		} else if page < 1 {
			details = append(details, invalid("page", httpapi.DetailOutOfRange, "page must be greater than or equal to 1"))
		} else {
			dto.Page = page
		}
	}

	if raw := strings.TrimSpace(string(c.Query("limit"))); raw != "" {
		limit, err := strconv.Atoi(raw)
		if err != nil {
			details = append(details, invalid("limit", httpapi.DetailMustBeInteger, "limit must be an integer"))
		} else if limit < 1 || limit > maxLimit {
			details = append(details, invalid("limit", httpapi.DetailOutOfRange, "limit must be between 1 and 100"))
		} else {
			dto.Limit = limit
		}
	}

	if raw := strings.TrimSpace(string(c.Query("status"))); raw != "" {
		switch raw {
		case "all", "active", "inactive":
			dto.Status = raw
		default:
			details = append(details, invalid("status", httpapi.DetailInvalidValue, "status must be one of: all, active, inactive"))
		}
	}

	if raw := strings.TrimSpace(string(c.Query("low_stock"))); raw != "" {
		switch raw {
		case "true":
			dto.LowStock = true
		case "false":
			dto.LowStock = false
		default:
			details = append(details, invalid("low_stock", httpapi.DetailInvalidValue, "low_stock must be true or false"))
		}
	}

	if len(details) > 0 {
		return nil, httpapi.Validation(details)
	}
	return newListProducts(dto), nil
}

func newListProducts(dto dtos.ListProductsQueryDTO) *ListProducts {
	query := &ListProducts{
		Page:     dto.Page,
		Limit:    dto.Limit,
		LowStock: dto.LowStock,
	}
	if dto.Search != "" {
		escaped := escapeLike(dto.Search)
		query.Search = &escaped
	}
	switch dto.Status {
	case "active":
		active := true
		query.IsActive = &active
	case "inactive":
		active := false
		query.IsActive = &active
	}
	return query
}

func escapeLike(value string) string {
	value = strings.ReplaceAll(value, `\`, `\\`)
	value = strings.ReplaceAll(value, `%`, `\%`)
	value = strings.ReplaceAll(value, `_`, `\_`)
	return value
}

func invalid(field, code, message string) httpapi.Detail {
	return httpapi.Detail{Field: field, Code: code, Message: message}
}
