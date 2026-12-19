package validate

import "strings"

// TrimPtr trims surrounding space on a present string pointer.
func TrimPtr(value *string) {
	if value == nil {
		return
	}
	*value = strings.TrimSpace(*value)
}

// NormalizeSKU trims and uppercases a present SKU pointer.
func NormalizeSKU(value *string) {
	if value == nil {
		return
	}
	*value = strings.ToUpper(strings.TrimSpace(*value))
}

// EmptyToNil trims a present string and stores empty values as null.
func EmptyToNil(value **string) {
	if value == nil || *value == nil {
		return
	}
	if strings.TrimSpace(**value) == "" {
		*value = nil
		return
	}
	trimmed := strings.TrimSpace(**value)
	**value = trimmed
}
