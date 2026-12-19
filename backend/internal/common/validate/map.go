package validate

import (
	"errors"
	"fmt"
	"strings"

	"github.com/go-playground/validator/v10"
	"iqz-technical-test/internal/common/httpapi"
)

func mapValidationErrors(err error) []httpapi.Detail {
	var verrs validator.ValidationErrors
	if !errors.As(err, &verrs) {
		return []httpapi.Detail{{
			Field:   "body",
			Code:    httpapi.DetailInvalidValue,
			Message: "Some fields are invalid. Check the form and try again.",
		}}
	}

	details := make([]httpapi.Detail, 0, len(verrs))
	for _, fe := range verrs {
		details = append(details, httpapi.Detail{
			Field:   clientField(fe),
			Code:    detailCode(fe),
			Message: detailMessage(fe),
		})
	}
	return details
}

func clientField(fe validator.FieldError) string {
	ns := fe.Namespace()
	if ns == "" {
		return fe.Field()
	}
	if i := strings.Index(ns, "."); i >= 0 && !strings.Contains(ns[:i], "[") {
		return ns[i+1:]
	}
	return ns
}

func detailCode(fe validator.FieldError) string {
	switch fe.Tag() {
	case "required":
		return httpapi.DetailRequired
	case "runemin":
		return httpapi.DetailTooShort
	case "runemax":
		return httpapi.DetailTooLong
	case "sku":
		return httpapi.DetailInvalidSKU
	case "gte":
		return httpapi.DetailMustBeNonNegative
	case "gt":
		return httpapi.DetailMustBePositive
	case "lte", "max":
		if fe.Tag() == "max" && fe.Field() == "items" {
			return httpapi.DetailOutOfRange
		}
		return httpapi.DetailOutOfRange
	case "min":
		if fe.Field() == "items" {
			return httpapi.DetailEmpty
		}
		return httpapi.DetailTooShort
	case "oneof":
		return httpapi.DetailInvalidValue
	case "duplicate_sku":
		return httpapi.DetailDuplicateSKUInOrder
	default:
		return httpapi.DetailInvalidValue
	}
}

func detailMessage(fe validator.FieldError) string {
	field := fieldLabel(clientField(fe))
	switch fe.Tag() {
	case "required":
		return fmt.Sprintf("%s is required.", field)
	case "runemin":
		return fmt.Sprintf("%s is too short.", field)
	case "runemax":
		return fmt.Sprintf("%s is too long.", field)
	case "sku":
		return "SKU format is invalid."
	case "gte":
		return fmt.Sprintf("%s must be greater than or equal to %s.", field, fe.Param())
	case "gt":
		return fmt.Sprintf("%s must be greater than 0.", field)
	case "lte":
		return fmt.Sprintf("%s is out of range.", field)
	case "min":
		if fe.Field() == "items" {
			return "Items must not be empty."
		}
		return fmt.Sprintf("%s is too short.", field)
	case "max":
		return fmt.Sprintf("%s is out of range.", field)
	case "oneof":
		return fmt.Sprintf("%s must be one of: %s.", field, strings.ReplaceAll(fe.Param(), " ", ", "))
	case "duplicate_sku":
		return "The same SKU cannot appear twice in one order."
	default:
		return fmt.Sprintf("%s is invalid.", field)
	}
}

func fieldLabel(field string) string {
	switch field {
	case "name":
		return "Name"
	case "price":
		return "Price"
	case "description":
		return "Description"
	case "is_active":
		return "Active status"
	case "sku":
		return "SKU"
	case "stock":
		return "Stock"
	case "qty":
		return "Quantity"
	case "type":
		return "Type"
	case "note":
		return "Note"
	case "customer":
		return "Customer"
	case "items":
		return "Items"
	default:
		if i := strings.LastIndex(field, "."); i >= 0 {
			return fieldLabel(field[i+1:])
		}
		return field
	}
}
