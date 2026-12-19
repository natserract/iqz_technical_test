package products_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"testing"

	"github.com/cloudwego/hertz/pkg/app/server"
	"github.com/cloudwego/hertz/pkg/common/ut"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/id"
	"iqz-technical-test/internal/products/configuration"
	"iqz-technical-test/internal/products/contracts/dto"
	"iqz-technical-test/internal/products/contracts/params"
	createendpoints "iqz-technical-test/internal/products/features/create_product/v1/endpoints"
	deleteendpoints "iqz-technical-test/internal/products/features/delete_product/v1/endpoints"
	listendpoints "iqz-technical-test/internal/products/features/list_products/v1/endpoints"
	updateendpoints "iqz-technical-test/internal/products/features/update_product/v1/endpoints"
	"iqz-technical-test/internal/validate"
	"iqz-technical-test/pkg/database/postgres"
	"iqz-technical-test/pkg/http/hertz"
	"iqz-technical-test/pkg/http/hertz/contracts"
	"iqz-technical-test/pkg/logger"
	"iqz-technical-test/pkg/testutil"
	"iqz-technical-test/schema/postgres/gen"
)

var (
	testDB *postgres.Postgres
	engine *server.Hertz
)

func TestMain(m *testing.M) {
	db, err := testutil.SetupTestDB()
	if err != nil {
		fmt.Fprintf(os.Stderr, "setup test db: %v\n", err)
		os.Exit(1)
	}
	testDB = db
	querier := gen.New()
	if err := configuration.ConfigureMediator(db, querier); err != nil {
		fmt.Fprintf(os.Stderr, "mediatr: %v\n", err)
		os.Exit(1)
	}

	engine = server.Default()
	group := engine.Group("/api").Group("/products")
	routeParams := params.ProductsRouteParams{
		Logger:        logger.NewLogger("error", "test"),
		ProductsGroup: group,
		Validator:     validate.New(),
		DB:            db,
		Querier:       querier,
	}
	hertz.RegisterEndpoints([]contracts.Endpoint{
		createendpoints.NewCreateProductEndpoint(routeParams),
		listendpoints.NewListProductsEndpoint(routeParams),
		updateendpoints.NewUpdateProductEndpoint(routeParams),
		deleteendpoints.NewDeleteProductEndpoint(routeParams),
	})

	code := m.Run()
	testutil.TeardownTestDB()
	os.Exit(code)
}

func TestCreateProduct(t *testing.T) {
	resetDB(t)

	created := createProduct(t, `{"name":"New Tea","price":12000,"description":"fresh"}`)
	if !id.Valid(id.Product, created.ID) {
		t.Fatalf("id = %q, want product TypeID", created.ID)
	}
	if !id.ValidSKU(created.SKU) {
		t.Fatalf("sku = %q, want generated sortable SKU", created.SKU)
	}
	if created.Stock != 0 || !created.IsActive || created.LastMovementAt != nil {
		t.Fatalf("created product = %+v", created)
	}

	skuBanned := perform(t, http.MethodPost, "/api/products", `{"sku":"SKU-NEW","name":"Dup","price":1}`)
	assertError(t, skuBanned, consts.StatusBadRequest, httpapi.CodeValidationError)

	invalid := perform(t, http.MethodPost, "/api/products", `{"name":""}`)
	assertError(t, invalid, consts.StatusBadRequest, httpapi.CodeValidationError)

	zeroPrice := perform(t, http.MethodPost, "/api/products", `{"name":"Free Tea","price":0}`)
	assertError(t, zeroPrice, consts.StatusBadRequest, httpapi.CodeValidationError)

	stock := perform(t, http.MethodPost, "/api/products", `{"name":"Stocked","price":1,"stock":4}`)
	assertError(t, stock, consts.StatusBadRequest, httpapi.CodeValidationError)
}

func TestListProducts(t *testing.T) {
	resetDB(t)
	insertProduct(t, "SKU-AAA", "Kopi List", 1000, 12, true)
	insertProduct(t, "SKU-BBB", "Teh List", 1000, 4, true)
	insertProduct(t, "SKU-CCC", "Hidden List", 1000, 20, false)
	insertMovement(t, "SKU-BBB", 4)

	all := listProducts(t, "/api/products")
	if all.Total != 3 || all.Page != 1 || all.Limit != 20 || len(all.Data) != 3 {
		t.Fatalf("list = %+v", all)
	}
	if all.Data[0].SKU != "SKU-CCC" || all.Data[1].SKU != "SKU-BBB" || all.Data[2].SKU != "SKU-AAA" {
		t.Fatalf("list order = [%s %s %s], want latest created first", all.Data[0].SKU, all.Data[1].SKU, all.Data[2].SKU)
	}

	search := listProducts(t, "/api/products?search=kopi")
	if search.Total != 1 || search.Data[0].SKU != "SKU-AAA" {
		t.Fatalf("search = %+v", search)
	}

	inactive := listProducts(t, "/api/products?status=inactive")
	if inactive.Total != 1 || inactive.Data[0].SKU != "SKU-CCC" {
		t.Fatalf("inactive = %+v", inactive)
	}

	low := listProducts(t, "/api/products?low_stock=true")
	if low.Total != 1 || low.Data[0].SKU != "SKU-BBB" {
		t.Fatalf("low stock = %+v", low)
	}
	if low.Data[0].LastMovementAt == nil {
		t.Fatal("expected last_movement_at on SKU-BBB")
	}

	page := listProducts(t, "/api/products?page=2&limit=2")
	if page.Total != 3 || page.Page != 2 || page.Limit != 2 || len(page.Data) != 1 {
		t.Fatalf("page = %+v", page)
	}

	empty := listProducts(t, "/api/products?page=9&limit=2")
	if empty.Total != 3 || len(empty.Data) != 0 {
		t.Fatalf("empty page = %+v", empty)
	}

	bad := perform(t, http.MethodGet, "/api/products?limit=0", "")
	assertError(t, bad, consts.StatusBadRequest, httpapi.CodeValidationError)
}

func TestUpdateProduct(t *testing.T) {
	resetDB(t)
	created := createProduct(t, `{"name":"Before","price":1500}`)

	updated := perform(t, http.MethodPut, fmt.Sprintf("/api/products/%s", created.ID), `{"name":"After","price":2500,"description":null,"is_active":false}`)
	if updated.Code != consts.StatusOK {
		t.Fatalf("status = %d body = %s", updated.Code, updated.Body.String())
	}
	var product dto.ProductResponse
	decode(t, updated.Body.Bytes(), &product)
	if product.Name != "After" || product.Price != 2500 || product.IsActive || product.SKU != created.SKU || product.Stock != 0 {
		t.Fatalf("updated = %+v", product)
	}

	missing := perform(t, http.MethodPut, "/api/products/prd_00000000000000000000000000", `{"name":"After","price":2500,"description":null,"is_active":true}`)
	assertError(t, missing, consts.StatusNotFound, httpapi.CodeNotFound)

	banned := perform(t, http.MethodPut, fmt.Sprintf("/api/products/%s", created.ID), `{"name":"After","price":2500,"description":null,"is_active":true,"sku":"SKU-ZZZ"}`)
	assertError(t, banned, consts.StatusBadRequest, httpapi.CodeValidationError)
}

func TestDeleteProduct(t *testing.T) {
	resetDB(t)
	fresh := createProduct(t, `{"name":"Delete Me","price":900}`)
	kept := createProduct(t, `{"name":"Keep Me","price":900}`)
	insertMovement(t, kept.SKU, 2)

	deleted := perform(t, http.MethodDelete, fmt.Sprintf("/api/products/%s", fresh.ID), "")
	if deleted.Code != consts.StatusNoContent {
		t.Fatalf("delete status = %d body = %s", deleted.Code, deleted.Body.String())
	}

	history := perform(t, http.MethodDelete, fmt.Sprintf("/api/products/%s", kept.ID), "")
	assertError(t, history, consts.StatusConflict, httpapi.CodeProductHasHistory)

	missing := perform(t, http.MethodDelete, "/api/products/prd_00000000000000000000000000", "")
	assertError(t, missing, consts.StatusNotFound, httpapi.CodeNotFound)
}

type httpResult struct {
	Code int
	Body *bytes.Buffer
}

func perform(t *testing.T, method, path, body string) httpResult {
	t.Helper()
	var reqBody *ut.Body
	headers := []ut.Header{}
	if body != "" {
		reqBody = &ut.Body{Body: bytes.NewBufferString(body), Len: len(body)}
		headers = append(headers, ut.Header{Key: "Content-Type", Value: "application/json"})
	}
	w := ut.PerformRequest(engine.Engine, method, path, reqBody, headers...)
	resp := w.Result()
	return httpResult{Code: resp.StatusCode(), Body: bytes.NewBuffer(resp.Body())}
}

func createProduct(t *testing.T, body string) dto.ProductResponse {
	t.Helper()
	result := perform(t, http.MethodPost, "/api/products", body)
	if result.Code != consts.StatusCreated {
		t.Fatalf("create status = %d body = %s", result.Code, result.Body.String())
	}
	var product dto.ProductResponse
	decode(t, result.Body.Bytes(), &product)
	return product
}

func listProducts(t *testing.T, path string) dto.ProductListResponse {
	t.Helper()
	result := perform(t, http.MethodGet, path, "")
	if result.Code != consts.StatusOK {
		t.Fatalf("list status = %d body = %s", result.Code, result.Body.String())
	}
	var list dto.ProductListResponse
	decode(t, result.Body.Bytes(), &list)
	return list
}

func assertError(t *testing.T, result httpResult, status int, code string) {
	t.Helper()
	if result.Code != status {
		t.Fatalf("status = %d, want %d body = %s", result.Code, status, result.Body.String())
	}
	var payload httpapi.Envelope
	decode(t, result.Body.Bytes(), &payload)
	if payload.Error.Code != code {
		t.Fatalf("code = %q, want %q", payload.Error.Code, code)
	}
}

func decode(t *testing.T, body []byte, dst any) {
	t.Helper()
	if err := json.Unmarshal(body, dst); err != nil {
		t.Fatalf("decode %s: %v", body, err)
	}
}

func resetDB(t *testing.T) {
	t.Helper()
	_, err := testDB.Db.Exec(context.Background(), `
		TRUNCATE idempotency_keys, stock_movements, sales_order_items, sales_orders, products
		RESTART IDENTITY CASCADE
	`)
	if err != nil {
		t.Fatalf("truncate: %v", err)
	}
}

func insertProduct(t *testing.T, sku, name string, price int64, stock int32, active bool) {
	t.Helper()
	productID, err := id.New(id.Product)
	if err != nil {
		t.Fatalf("product id: %v", err)
	}
	_, err = testDB.Db.Exec(context.Background(), `
		INSERT INTO products (id, sku, name, price, stock, is_active)
		VALUES ($1, $2, $3, $4, $5, $6)
	`, productID, sku, name, price, stock, active)
	if err != nil {
		t.Fatalf("insert product: %v", err)
	}
}

func insertMovement(t *testing.T, sku string, qty int32) {
	t.Helper()
	movementID, err := id.New(id.Movement)
	if err != nil {
		t.Fatalf("movement id: %v", err)
	}
	_, err = testDB.Db.Exec(context.Background(), `
		INSERT INTO stock_movements (id, product_id, type, qty, note)
		SELECT $3, id, 'in', $2, 'test'
		FROM products
		WHERE sku = $1
	`, sku, qty, movementID)
	if err != nil {
		t.Fatalf("insert movement: %v", err)
	}
}
