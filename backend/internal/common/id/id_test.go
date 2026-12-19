package id_test

import (
	"testing"

	"iqz-technical-test/internal/common/id"
)

func TestNewAndValid(t *testing.T) {
	t.Parallel()

	got, err := id.New(id.Product)
	if err != nil {
		t.Fatal(err)
	}
	if !id.Valid(id.Product, got) {
		t.Fatalf("generated id %q is not a valid product TypeID", got)
	}
	if id.Valid(id.Order, got) {
		t.Fatalf("product id %q should not validate as an order id", got)
	}
	if id.Valid(id.Product, "prd_not-a-typeid") {
		t.Fatal("invalid suffix should fail")
	}
}

func TestSKU(t *testing.T) {
	t.Parallel()

	first, err := id.SKU()
	if err != nil {
		t.Fatal(err)
	}
	second, err := id.SKU()
	if err != nil {
		t.Fatal(err)
	}
	if !id.ValidSKU(first) {
		t.Fatalf("sku = %q", first)
	}
	if !id.ValidSKU(second) {
		t.Fatalf("sku = %q", second)
	}
	if first == second {
		t.Fatalf("generated SKUs collided: %q", first)
	}
	if id.ValidSKU("SKU-001") {
		t.Fatal("sequential SKU should not match generated form")
	}
}
