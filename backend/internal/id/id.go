package id

import (
	"fmt"
	"regexp"
	"strings"

	"go.jetify.com/typeid/v2"
)

const (
	Product   = "prd"
	Order     = "ord"
	OrderItem = "oit"
	Movement  = "mov"
	skuPrefix = "sku"
)

var skuPattern = regexp.MustCompile(`^SKU-[0-7][0-9A-HJKMNP-TV-Z]{25}$`)

// New returns a TypeID for the given prefix.
func New(prefix string) (string, error) {
	tid, err := typeid.Generate(prefix)
	if err != nil {
		return "", err
	}
	return tid.String(), nil
}

// Valid reports whether value is a TypeID with the expected prefix.
func Valid(prefix, value string) bool {
	tid, err := typeid.Parse(value)
	return err == nil && tid.Prefix() == prefix
}

// SKU returns a generated product SKU: SKU- plus a 26-char TypeID suffix.
func SKU() (string, error) {
	tid, err := typeid.Generate(skuPrefix)
	if err != nil {
		return "", err
	}
	suffix, ok := strings.CutPrefix(tid.String(), skuPrefix+"_")
	if !ok {
		return "", fmt.Errorf("generated sku TypeID %q is missing prefix", tid.String())
	}
	return "SKU-" + strings.ToUpper(suffix), nil
}

// ValidSKU reports whether value is a generated sortable SKU.
func ValidSKU(value string) bool {
	return skuPattern.MatchString(value)
}
