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
	adjustdtos "iqz-technical-test/internal/products/features/adjust_stock/v1/dtos"
	adjustendpoints "iqz-technical-test/internal/products/features/adjust_stock/v1/endpoints"
	createendpoints "iqz-technical-test/internal/products/features/create_product/v1/endpoints"
	deleteendpoints "iqz-technical-test/internal/products/features/delete_product/v1/endpoints"
	summarydtos "iqz-technical-test/internal/products/features/get_summary/v1/dtos"
	summaryendpoints "iqz-technical-test/internal/products/features/get_summary/v1/endpoints"
	movementendpoints "iqz-technical-test/internal/products/features/list_movements/v1/endpoints"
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
	api := engine.Group("/api")
	group := api.Group("/products")
	routeParams := params.ProductsRouteParams{
		Logger:        logger.NewLogger("error", "test"),
		APIGroup:      api,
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
		adjustendpoints.NewAdjustStockEndpoint(routeParams),
		movementendpoints.NewListMovementsEndpoint(routeParams),
		summaryendpoints.NewGetSummaryEndpoint(routeParams),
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

func TestAdjustStock(t *testing.T) {
	resetDB(t)
	created := createProduct(t, `{"name":"Adjust Tea","price":12000}`)

	in := perform(t, http.MethodPost, "/api/products/"+created.ID+"/stock", `{"type":"in","qty":5,"note":"restock"}`)
	if in.Code != consts.StatusCreated {
		t.Fatalf("in status = %d body = %s", in.Code, in.Body.String())
	}
	var added adjustdtos.AdjustStockResponseDTO
	decode(t, in.Body.Bytes(), &added)
	if added.Product.Stock != 5 || added.Product.LastMovementAt == nil {
		t.Fatalf("in product = %+v", added.Product)
	}
	if !id.Valid(id.Movement, added.Movement.ID) || added.Movement.ProductID != created.ID || added.Movement.Type != "in" || added.Movement.Qty != 5 {
		t.Fatalf("in movement = %+v", added.Movement)
	}
	if added.Movement.Note == nil || *added.Movement.Note != "restock" || added.Movement.OrderID != nil {
		t.Fatalf("in movement refs = %+v", added.Movement)
	}

	out := perform(t, http.MethodPost, "/api/products/"+created.ID+"/stock", `{"type":"out","qty":2}`)
	if out.Code != consts.StatusCreated {
		t.Fatalf("out status = %d body = %s", out.Code, out.Body.String())
	}
	var removed adjustdtos.AdjustStockResponseDTO
	decode(t, out.Body.Bytes(), &removed)
	if removed.Product.Stock != 3 || removed.Movement.Type != "out" || removed.Movement.Qty != 2 || removed.Movement.Note != nil {
		t.Fatalf("out result = %+v", removed)
	}

	overdraw := perform(t, http.MethodPost, "/api/products/"+created.ID+"/stock", `{"type":"out","qty":4}`)
	assertError(t, overdraw, consts.StatusConflict, httpapi.CodeInsufficientStock)
	var payload httpapi.Envelope
	decode(t, overdraw.Body.Bytes(), &payload)
	if payload.Error.Available == nil || *payload.Error.Available != 3 {
		t.Fatalf("available = %v, want 3", payload.Error.Available)
	}
	assertProductStock(t, created.ID, 3)
	assertMovementCount(t, created.ID, 2)

	insertProduct(t, "SKU-INACTIVE", "Hidden Tea", 1000, 4, false)
	inactiveID := productIDBySKU(t, "SKU-INACTIVE")
	inactive := perform(t, http.MethodPost, "/api/products/"+inactiveID+"/stock", `{"type":"out","qty":1,"note":"sample"}`)
	if inactive.Code != consts.StatusCreated {
		t.Fatalf("inactive status = %d body = %s", inactive.Code, inactive.Body.String())
	}
	var inactiveResult adjustdtos.AdjustStockResponseDTO
	decode(t, inactive.Body.Bytes(), &inactiveResult)
	if inactiveResult.Product.Stock != 3 || inactiveResult.Product.IsActive {
		t.Fatalf("inactive product = %+v", inactiveResult.Product)
	}

	missing := perform(t, http.MethodPost, "/api/products/prd_00000000000000000000000000/stock", `{"type":"in","qty":1}`)
	assertError(t, missing, consts.StatusNotFound, httpapi.CodeNotFound)

	badID := perform(t, http.MethodPost, "/api/products/not-an-id/stock", `{"type":"in","qty":1}`)
	assertError(t, badID, consts.StatusBadRequest, httpapi.CodeValidationError)

	badBody := perform(t, http.MethodPost, "/api/products/"+created.ID+"/stock", `{"type":"adjust","qty":1}`)
	assertError(t, badBody, consts.StatusBadRequest, httpapi.CodeValidationError)
}

func TestGetSummary(t *testing.T) {
	resetDB(t)

	empty := getSummary(t)
	if empty.TotalProducts != 0 || empty.ActiveProducts != 0 || empty.TotalStockValue != 0 || empty.LowStockCount != 0 {
		t.Fatalf("empty summary = %+v", empty)
	}

	insertProduct(t, "SKU-AAA", "Kopi Summary", 1000, 12, true)
	insertProduct(t, "SKU-BBB", "Teh Summary", 2500, 4, true)
	insertProduct(t, "SKU-CCC", "Hidden Summary", 4000, 8, false)

	mixed := getSummary(t)
	if mixed.TotalProducts != 3 || mixed.ActiveProducts != 2 || mixed.LowStockCount != 2 {
		t.Fatalf("mixed summary = %+v", mixed)
	}
	if mixed.TotalStockValue != 1000*12+2500*4+4000*8 {
		t.Fatalf("stock value = %d", mixed.TotalStockValue)
	}

	adjusted := perform(t, http.MethodPost, "/api/products/"+productIDBySKU(t, "SKU-BBB")+"/stock", `{"type":"in","qty":8}`)
	if adjusted.Code != consts.StatusCreated {
		t.Fatalf("adjust status = %d body = %s", adjusted.Code, adjusted.Body.String())
	}

	after := getSummary(t)
	if after.TotalProducts != 3 || after.ActiveProducts != 2 || after.LowStockCount != 1 {
		t.Fatalf("adjusted summary = %+v", after)
	}
	if after.TotalStockValue != 1000*12+2500*12+4000*8 {
		t.Fatalf("adjusted stock value = %d", after.TotalStockValue)
	}
}

func TestListMovements(t *testing.T) {
	resetDB(t)
	created := createProduct(t, `{"name":"History Tea","price":12000}`)

	empty := listMovements(t, created.ID)
	if len(empty.Data) != 0 {
		t.Fatalf("empty history = %+v", empty)
	}

	in := perform(t, http.MethodPost, "/api/products/"+created.ID+"/stock", `{"type":"in","qty":5,"note":"restock"}`)
	if in.Code != consts.StatusCreated {
		t.Fatalf("in status = %d body = %s", in.Code, in.Body.String())
	}
	var added adjustdtos.AdjustStockResponseDTO
	decode(t, in.Body.Bytes(), &added)

	out := perform(t, http.MethodPost, "/api/products/"+created.ID+"/stock", `{"type":"out","qty":2}`)
	if out.Code != consts.StatusCreated {
		t.Fatalf("out status = %d body = %s", out.Code, out.Body.String())
	}
	var removed adjustdtos.AdjustStockResponseDTO
	decode(t, out.Body.Bytes(), &removed)

	history := listMovements(t, created.ID)
	if len(history.Data) != 2 {
		t.Fatalf("history = %+v", history)
	}
	if history.Data[0].ID != removed.Movement.ID || history.Data[0].Type != "out" || history.Data[0].Qty != 2 {
		t.Fatalf("newest movement = %+v, want out %s", history.Data[0], removed.Movement.ID)
	}
	if history.Data[1].ID != added.Movement.ID || history.Data[1].Type != "in" || history.Data[1].Qty != 5 {
		t.Fatalf("older movement = %+v, want in %s", history.Data[1], added.Movement.ID)
	}
	if history.Data[1].Note == nil || *history.Data[1].Note != "restock" || history.Data[1].OrderID != nil {
		t.Fatalf("in movement refs = %+v", history.Data[1])
	}
	if history.Data[0].ProductID != created.ID || history.Data[0].CreatedAt == "" {
		t.Fatalf("out movement fields = %+v", history.Data[0])
	}

	missing := perform(t, http.MethodGet, "/api/products/prd_00000000000000000000000000/movements", "")
	assertError(t, missing, consts.StatusNotFound, httpapi.CodeNotFound)

	badID := perform(t, http.MethodGet, "/api/products/not-an-id/movements", "")
	assertError(t, badID, consts.StatusBadRequest, httpapi.CodeValidationError)

	tiedProduct := createProduct(t, `{"name":"Tied Tea","price":12000}`)
	olderID, err := id.New(id.Movement)
	if err != nil {
		t.Fatalf("older movement id: %v", err)
	}
	newerID, err := id.New(id.Movement)
	if err != nil {
		t.Fatalf("newer movement id: %v", err)
	}
	if olderID > newerID {
		olderID, newerID = newerID, olderID
	}
	_, err = testDB.Db.Exec(context.Background(), `
		INSERT INTO stock_movements (id, product_id, type, qty, note, created_at)
		VALUES
			($1, $3, 'in', 1, 'tie-a', '2026-12-19T10:00:00Z'),
			($2, $3, 'out', 1, 'tie-b', '2026-12-19T10:00:00Z')
	`, olderID, newerID, tiedProduct.ID)
	if err != nil {
		t.Fatalf("insert tied movements: %v", err)
	}

	tied := listMovements(t, tiedProduct.ID)
	if len(tied.Data) != 2 || tied.Data[0].ID != newerID || tied.Data[1].ID != olderID {
		t.Fatalf("tie-break order = %+v, want %s then %s", tied.Data, newerID, olderID)
	}
}

func listMovements(t *testing.T, productID string) dto.MovementListResponse {
	t.Helper()
	result := perform(t, http.MethodGet, "/api/products/"+productID+"/movements", "")
	if result.Code != consts.StatusOK {
		t.Fatalf("list movements status = %d body = %s", result.Code, result.Body.String())
	}
	var list dto.MovementListResponse
	decode(t, result.Body.Bytes(), &list)
	return list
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

func getSummary(t *testing.T) summarydtos.GetSummaryResponseDTO {
	t.Helper()
	result := perform(t, http.MethodGet, "/api/summary", "")
	if result.Code != consts.StatusOK {
		t.Fatalf("summary status = %d body = %s", result.Code, result.Body.String())
	}
	var summary summarydtos.GetSummaryResponseDTO
	decode(t, result.Body.Bytes(), &summary)
	return summary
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

func productIDBySKU(t *testing.T, sku string) string {
	t.Helper()
	var productID string
	err := testDB.Db.QueryRow(context.Background(), `SELECT id FROM products WHERE sku = $1`, sku).Scan(&productID)
	if err != nil {
		t.Fatalf("product id for %s: %v", sku, err)
	}
	return productID
}

func assertProductStock(t *testing.T, productID string, want int32) {
	t.Helper()
	var stock int32
	err := testDB.Db.QueryRow(context.Background(), `SELECT stock FROM products WHERE id = $1`, productID).Scan(&stock)
	if err != nil {
		t.Fatalf("stock: %v", err)
	}
	if stock != want {
		t.Fatalf("stock = %d, want %d", stock, want)
	}
}

func assertMovementCount(t *testing.T, productID string, want int) {
	t.Helper()
	var count int
	err := testDB.Db.QueryRow(context.Background(), `SELECT COUNT(*) FROM stock_movements WHERE product_id = $1`, productID).Scan(&count)
	if err != nil {
		t.Fatalf("movement count: %v", err)
	}
	if count != want {
		t.Fatalf("movement count = %d, want %d", count, want)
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
