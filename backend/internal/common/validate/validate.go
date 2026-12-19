// Package validate checks StockFlow request bodies with validator v10.
package validate

import (
	"fmt"
	"reflect"
	"regexp"
	"strconv"
	"strings"
	"unicode/utf8"

	"github.com/go-playground/validator/v10"
	"iqz-technical-test/internal/common/httpapi"
)

var skuPattern = regexp.MustCompile(`^[A-Z0-9][A-Z0-9_-]{0,63}$`)

// New returns a shared v10 validator with JSON field names and StockFlow tags.
func New() *validator.Validate {
	v := validator.New(validator.WithRequiredStructEnabled())
	v.RegisterTagNameFunc(jsonTagName)
	if err := v.RegisterValidation("sku", validateSKU); err != nil {
		panic(fmt.Sprintf("register sku validator: %v", err))
	}
	if err := v.RegisterValidation("runemin", validateRuneMin); err != nil {
		panic(fmt.Sprintf("register runemin validator: %v", err))
	}
	if err := v.RegisterValidation("runemax", validateRuneMax); err != nil {
		panic(fmt.Sprintf("register runemax validator: %v", err))
	}
	return v
}

func jsonTagName(fld reflect.StructField) string {
	name := strings.SplitN(fld.Tag.Get("json"), ",", 2)[0]
	if name == "-" {
		return ""
	}
	return name
}

func validateSKU(fl validator.FieldLevel) bool {
	return skuPattern.MatchString(fl.Field().String())
}

func validateRuneMin(fl validator.FieldLevel) bool {
	min, ok := parseIntParam(fl.Param())
	if !ok {
		return false
	}
	return utf8.RuneCountInString(fl.Field().String()) >= min
}

func validateRuneMax(fl validator.FieldLevel) bool {
	max, ok := parseIntParam(fl.Param())
	if !ok {
		return false
	}
	return utf8.RuneCountInString(fl.Field().String()) <= max
}

func parseIntParam(param string) (int, bool) {
	n, err := strconv.Atoi(param)
	if err != nil {
		return 0, false
	}
	return n, true
}

// Check runs v10 struct validation and maps failures to the brief envelope.
func Check(v *validator.Validate, dst any) *httpapi.Error {
	err := v.Struct(dst)
	if err == nil {
		return nil
	}
	return httpapi.Validation(mapValidationErrors(err))
}
