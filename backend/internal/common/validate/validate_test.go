package validate_test

import (
	"fmt"
	"strings"
	"testing"

	"github.com/go-playground/validator/v10"
	"iqz-technical-test/internal/common/validate"
	"iqz-technical-test/internal/common/httpapi"
	createorder "iqz-technical-test/internal/orders/features/create_order/v1/commands"
	createorderdtos "iqz-technical-test/internal/orders/features/create_order/v1/dtos"
	adjuststock "iqz-technical-test/internal/products/features/adjust_stock/v1/commands"
	createproduct "iqz-technical-test/internal/products/features/create_product/v1/commands"
	updateproduct "iqz-technical-test/internal/products/features/update_product/v1/commands"
)

func newValidator() *validator.Validate {
	v := validate.New()
	createorderdtos.RegisterValidation(v)
	return v
}

func TestParseCreateProduct(t *testing.T) {
	t.Parallel()
	v := newValidator()

	t.Run("valid trims name", func(t *testing.T) {
		t.Parallel()
		cmd, err := createproduct.Parse(v, []byte(`{"name":" Kopi ","price":85000}`))
		if err != nil {
			t.Fatalf("unexpected error: %v details=%v", err, err.Payload.Error.Details)
		}
		if cmd.Name != "Kopi" {
			t.Fatalf("name = %v", cmd.Name)
		}
		if !cmd.IsActive {
			t.Fatal("is_active should default to true")
		}
	})

	cases := []struct {
		name       string
		body       string
		wantCode   string
		wantField  string
		wantDetail string
	}{
		{name: "stock present", body: `{"name":"Kopi","price":1,"stock":3}`, wantCode: httpapi.CodeValidationError, wantField: "stock", wantDetail: httpapi.DetailNotAllowed},
		{name: "sku present", body: `{"sku":"SKU-001","name":"Kopi","price":1}`, wantCode: httpapi.CodeValidationError, wantField: "sku", wantDetail: httpapi.DetailNotAllowed},
		{name: "missing name", body: `{"price":1}`, wantCode: httpapi.CodeValidationError, wantField: "name", wantDetail: httpapi.DetailRequired},
		{name: "missing price", body: `{"name":"Kopi"}`, wantCode: httpapi.CodeValidationError, wantField: "price", wantDetail: httpapi.DetailRequired},
		{name: "empty name", body: `{"name":"  ","price":1}`, wantCode: httpapi.CodeValidationError, wantField: "name", wantDetail: httpapi.DetailTooShort},
		{name: "zero price", body: `{"name":"Kopi","price":0}`, wantCode: httpapi.CodeValidationError, wantField: "price", wantDetail: httpapi.DetailMustBePositive},
		{name: "negative price", body: `{"name":"Kopi","price":-1}`, wantCode: httpapi.CodeValidationError, wantField: "price", wantDetail: httpapi.DetailMustBePositive},
		{name: "long description", body: fmt.Sprintf(`{"name":"Kopi","price":1,"description":"%s"}`, strings.Repeat("a", 2001)), wantCode: httpapi.CodeValidationError, wantField: "description", wantDetail: httpapi.DetailTooLong},
		{name: "float price", body: `{"name":"Kopi","price":1.5}`, wantCode: httpapi.CodeInvalidJSON},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			_, err := createproduct.Parse(v, []byte(tc.body))
			assertAPIError(t, err, tc.wantCode, tc.wantField, tc.wantDetail)
		})
	}
}

func TestParseUpdateProduct(t *testing.T) {
	t.Parallel()
	v := newValidator()

	t.Run("missing is_active", func(t *testing.T) {
		t.Parallel()
		_, err := updateproduct.Parse(v, "prd_01ma6tke4df6pvwbqetjxmfwme", []byte(`{"name":"Kopi","price":1}`))
		assertAPIError(t, err, httpapi.CodeValidationError, "is_active", httpapi.DetailRequired)
	})

	t.Run("zero price", func(t *testing.T) {
		t.Parallel()
		_, err := updateproduct.Parse(v, "prd_01ma6tke4df6pvwbqetjxmfwme", []byte(`{"name":"Kopi","price":0,"description":null,"is_active":true}`))
		assertAPIError(t, err, httpapi.CodeValidationError, "price", httpapi.DetailMustBePositive)
	})

	t.Run("sku banned", func(t *testing.T) {
		t.Parallel()
		_, err := updateproduct.Parse(v, "prd_01ma6tke4df6pvwbqetjxmfwme", []byte(`{"name":"Kopi","price":1,"is_active":true,"sku":"SKU-002"}`))
		assertAPIError(t, err, httpapi.CodeValidationError, "sku", httpapi.DetailNotAllowed)
		if err != nil && err.Payload.Error.Details[0].Message != "SKU cannot be changed from this form." {
			t.Fatalf("message = %q", err.Payload.Error.Details[0].Message)
		}
	})

	t.Run("stock banned", func(t *testing.T) {
		t.Parallel()
		_, err := updateproduct.Parse(v, "prd_01ma6tke4df6pvwbqetjxmfwme", []byte(`{"name":"Kopi","price":1,"is_active":true,"stock":4}`))
		assertAPIError(t, err, httpapi.CodeValidationError, "stock", httpapi.DetailNotAllowed)
		if err != nil && err.Payload.Error.Details[0].Message != "Stock cannot be changed from this form." {
			t.Fatalf("message = %q", err.Payload.Error.Details[0].Message)
		}
	})
}

func TestParseStockAdjust(t *testing.T) {
	t.Parallel()
	v := newValidator()

	cases := []struct {
		name       string
		body       string
		wantField  string
		wantDetail string
	}{
		{name: "bad type", body: `{"type":"adjust","qty":1}`, wantField: "type", wantDetail: httpapi.DetailInvalidValue},
		{name: "qty zero", body: `{"type":"out","qty":0}`, wantField: "qty", wantDetail: httpapi.DetailMustBePositive},
		{name: "qty over cap", body: `{"type":"in","qty":1000001}`, wantField: "qty", wantDetail: httpapi.DetailOutOfRange},
		{name: "note too long", body: fmt.Sprintf(`{"type":"in","qty":1,"note":"%s"}`, strings.Repeat("n", 501)), wantField: "note", wantDetail: httpapi.DetailTooLong},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			_, err := adjuststock.Parse(v, "prd_01ma6tke4df6pvwbqetjxmfwme", []byte(tc.body))
			assertAPIError(t, err, httpapi.CodeValidationError, tc.wantField, tc.wantDetail)
		})
	}
}

func TestParseCreateOrder(t *testing.T) {
	t.Parallel()
	v := newValidator()

	t.Run("valid", func(t *testing.T) {
		t.Parallel()
		cmd, err := createorder.Parse(v, []byte(`{"customer":" PT Maju ","items":[{"sku":"sku-001","qty":4}]}`))
		if err != nil {
			t.Fatalf("unexpected error: %v", err.Payload.Error.Details)
		}
		if cmd.Customer != "PT Maju" {
			t.Fatalf("customer = %v", cmd.Customer)
		}
		if len(cmd.Items) != 1 || cmd.Items[0].SKU != "SKU-001" || cmd.Items[0].Qty != 4 {
			t.Fatalf("items = %#v", cmd.Items)
		}
	})

	cases := []struct {
		name       string
		body       string
		wantField  string
		wantDetail string
	}{
		{name: "missing items", body: `{"customer":"PT"}`, wantField: "items", wantDetail: httpapi.DetailRequired},
		{name: "empty items", body: `{"customer":"PT","items":[]}`, wantField: "items", wantDetail: httpapi.DetailEmpty},
		{name: "qty zero", body: `{"customer":"PT","items":[{"sku":"SKU-001","qty":0}]}`, wantField: "items[0].qty", wantDetail: httpapi.DetailMustBePositive},
		{name: "duplicate sku", body: `{"customer":"PT","items":[{"sku":"sku-001","qty":1},{"sku":" SKU-001 ","qty":2}]}`, wantField: "items[1].sku", wantDetail: httpapi.DetailDuplicateSKUInOrder},
		{name: "missing customer", body: `{"items":[{"sku":"SKU-001","qty":1}]}`, wantField: "customer", wantDetail: httpapi.DetailRequired},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			_, err := createorder.Parse(v, []byte(tc.body))
			assertAPIError(t, err, httpapi.CodeValidationError, tc.wantField, tc.wantDetail)
		})
	}

	t.Run("too many items", func(t *testing.T) {
		t.Parallel()
		var b strings.Builder
		b.WriteString(`{"customer":"PT","items":[`)
		for i := 0; i < 101; i++ {
			if i > 0 {
				b.WriteByte(',')
			}
			fmt.Fprintf(&b, `{"sku":"SKU-%03d","qty":1}`, i)
		}
		b.WriteString(`]}`)
		_, err := createorder.Parse(v, []byte(b.String()))
		assertAPIError(t, err, httpapi.CodeValidationError, "items", httpapi.DetailOutOfRange)
	})

	t.Run("collects multiple failures", func(t *testing.T) {
		t.Parallel()
		_, err := createorder.Parse(v, []byte(`{"customer":"","items":[{"sku":"SKU-001","qty":0}]}`))
		if err == nil {
			t.Fatal("expected error")
		}
		if err.Payload.Error.Code != httpapi.CodeValidationError {
			t.Fatalf("code = %s", err.Payload.Error.Code)
		}
		if len(err.Payload.Error.Details) < 2 {
			t.Fatalf("details = %#v", err.Payload.Error.Details)
		}
	})
}

func assertAPIError(t *testing.T, err *httpapi.Error, code, field, detail string) {
	t.Helper()
	if err == nil {
		t.Fatal("expected error")
	}
	if err.Payload.Error.Code != code {
		t.Fatalf("code = %s, want %s; details=%#v", err.Payload.Error.Code, code, err.Payload.Error.Details)
	}
	if field == "" {
		return
	}
	for _, d := range err.Payload.Error.Details {
		if d.Field == field && (detail == "" || d.Code == detail) {
			return
		}
	}
	t.Fatalf("missing field %s code %s in %#v", field, detail, err.Payload.Error.Details)
}
