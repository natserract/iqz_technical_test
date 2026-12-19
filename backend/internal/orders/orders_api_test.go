package orders_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"sync"
	"testing"
	"time"

	"github.com/cloudwego/hertz/pkg/app/server"
	"github.com/cloudwego/hertz/pkg/common/ut"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"iqz-technical-test/internal/httpapi"
	"iqz-technical-test/internal/id"
	"iqz-technical-test/internal/orders/configuration"
	"iqz-technical-test/internal/orders/contracts/dto"
	"iqz-technical-test/internal/orders/contracts/params"
	cancelendpoints "iqz-technical-test/internal/orders/features/cancel_order/v1/endpoints"
	createendpoints "iqz-technical-test/internal/orders/features/create_order/v1/endpoints"
	getendpoints "iqz-technical-test/internal/orders/features/get_order/v1/endpoints"
	listendpoints "iqz-technical-test/internal/orders/features/list_orders/v1/endpoints"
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
	v := validate.New()
	if err := configuration.ConfigureMediator(v, db, querier); err != nil {
		fmt.Fprintf(os.Stderr, "mediatr: %v\n", err)
		os.Exit(1)
	}

	engine = server.Default()
	group := engine.Group("/api").Group("/orders")
	routeParams := params.OrdersRouteParams{
		Logger:      logger.NewLogger("error", "test"),
		OrdersGroup: group,
		Validator:   v,
		DB:          db,
		Querier:     querier,
	}
	hertz.RegisterEndpoints([]contracts.Endpoint{
		createendpoints.NewCreateOrderEndpoint(routeParams),
		listendpoints.NewListOrdersEndpoint(routeParams),
		getendpoints.NewGetOrderEndpoint(routeParams),
		cancelendpoints.NewCancelOrderEndpoint(routeParams),
	})

	code := m.Run()
	testutil.TeardownTestDB()
	os.Exit(code)
}

func TestCreateOrderHappyPath(t *testing.T) {
	resetDB(t)
	insertProduct(t, "SKU-001", "Kopi", 85000, 10, true)
	insertProduct(t, "SKU-005", "Sambal", 32000, 8, true)

	created := createOrder(t, `{"customer":"PT Maju Jaya","items":[{"sku":"SKU-001","qty":4},{"sku":"SKU-005","qty":2}]}`)
	if created.Status != "CREATED" || created.CancelledAt != nil {
		t.Fatalf("order = %+v", created)
	}
	if created.Total != 404000 {
		t.Fatalf("total = %d, want 404000", created.Total)
	}
	if len(created.Items) != 2 {
		t.Fatalf("items = %#v", created.Items)
	}
	if created.Items[0].UnitPrice != 85000 || created.Items[0].LineTotal != 340000 {
		t.Fatalf("item0 = %+v", created.Items[0])
	}
	if created.Items[1].UnitPrice != 32000 || created.Items[1].LineTotal != 64000 {
		t.Fatalf("item1 = %+v", created.Items[1])
	}

	assertProductStock(t, productIDBySKU(t, "SKU-001"), 6)
	assertProductStock(t, productIDBySKU(t, "SKU-005"), 6)
	assertOrderMovement(t, created.ID, "SKU-001", "out", 4)
	assertOrderMovement(t, created.ID, "SKU-005", "out", 2)
	assertInventoryInvariant(t)

	got := getOrder(t, created.ID)
	if got.ID != created.ID || got.Total != created.Total || len(got.Items) != 2 {
		t.Fatalf("get = %+v", got)
	}
}

func TestCreateOrderInsufficientStockIsAllOrNothing(t *testing.T) {
	resetDB(t)
	insertProduct(t, "SKU-001", "Kopi", 85000, 10, true)
	insertProduct(t, "SKU-003", "Gula", 28000, 2, true)
	insertProduct(t, "SKU-008", "Kecap", 22000, 0, true)

	result := perform(t, http.MethodPost, "/api/orders", `{
		"customer":"PT Maju Jaya",
		"items":[
			{"sku":"SKU-001","qty":1},
			{"sku":"SKU-003","qty":5},
			{"sku":"SKU-008","qty":1}
		]
	}`)
	assertError(t, result, consts.StatusConflict, httpapi.CodeInsufficientStock)

	var payload httpapi.Envelope
	decode(t, result.Body.Bytes(), &payload)
	if payload.Error.SKU != "SKU-003" || payload.Error.Available == nil || *payload.Error.Available != 2 {
		t.Fatalf("top-level short item = %+v", payload.Error)
	}
	if len(payload.Error.Items) != 2 {
		t.Fatalf("items = %#v", payload.Error.Items)
	}
	if payload.Error.Items[0].SKU != "SKU-003" || payload.Error.Items[0].Requested != 5 || payload.Error.Items[0].Available != 2 {
		t.Fatalf("short[0] = %+v", payload.Error.Items[0])
	}
	if payload.Error.Items[1].SKU != "SKU-008" || payload.Error.Items[1].Requested != 1 || payload.Error.Items[1].Available != 0 {
		t.Fatalf("short[1] = %+v", payload.Error.Items[1])
	}

	assertProductStock(t, productIDBySKU(t, "SKU-001"), 10)
	assertProductStock(t, productIDBySKU(t, "SKU-003"), 2)
	assertProductStock(t, productIDBySKU(t, "SKU-008"), 0)
	assertTableCount(t, "sales_orders", 0)
	assertTableCount(t, "sales_order_items", 0)
	assertMovementCount(t, productIDBySKU(t, "SKU-001"), 1)
	assertMovementCount(t, productIDBySKU(t, "SKU-003"), 1)
	assertMovementCount(t, productIDBySKU(t, "SKU-008"), 0)
}

func TestCreateOrderValidationBeatsInsufficientStock(t *testing.T) {
	resetDB(t)
	insertProduct(t, "SKU-003", "Gula", 28000, 1, true)

	result := perform(t, http.MethodPost, "/api/orders", `{
		"customer":"PT Maju Jaya",
		"items":[
			{"sku":"SKU-003","qty":5},
			{"sku":"SKU-999","qty":1}
		]
	}`)
	assertError(t, result, consts.StatusBadRequest, httpapi.CodeValidationError)

	var payload httpapi.Envelope
	decode(t, result.Body.Bytes(), &payload)
	if !hasDetail(payload.Error.Details, "items[1].sku", httpapi.DetailUnknownSKU) {
		t.Fatalf("details = %#v", payload.Error.Details)
	}
	assertProductStock(t, productIDBySKU(t, "SKU-003"), 1)
	assertTableCount(t, "sales_orders", 0)
}

func TestCreateOrderRejectsInactiveProduct(t *testing.T) {
	resetDB(t)
	insertProduct(t, "SKU-012", "Tisu", 14000, 4, false)

	result := perform(t, http.MethodPost, "/api/orders", `{"customer":"PT","items":[{"sku":"SKU-012","qty":1}]}`)
	assertError(t, result, consts.StatusBadRequest, httpapi.CodeValidationError)

	var payload httpapi.Envelope
	decode(t, result.Body.Bytes(), &payload)
	if !hasDetail(payload.Error.Details, "items[0].sku", httpapi.DetailProductInactive) {
		t.Fatalf("details = %#v", payload.Error.Details)
	}
	assertProductStock(t, productIDBySKU(t, "SKU-012"), 4)
}

func TestListOrdersNewestFirst(t *testing.T) {
	resetDB(t)
	insertProduct(t, "SKU-001", "Kopi", 85000, 10, true)
	insertProduct(t, "SKU-005", "Sambal", 32000, 8, true)

	first := createOrder(t, `{"customer":"First","items":[{"sku":"SKU-001","qty":1}]}`)
	second := createOrder(t, `{"customer":"Second","items":[{"sku":"SKU-005","qty":2}]}`)

	result := perform(t, http.MethodGet, "/api/orders", "")
	if result.Code != consts.StatusOK {
		t.Fatalf("list status = %d body = %s", result.Code, result.Body.String())
	}
	var list struct {
		Data []dto.OrderResponse `json:"data"`
	}
	decode(t, result.Body.Bytes(), &list)
	if len(list.Data) != 2 {
		t.Fatalf("list = %#v", list.Data)
	}
	if list.Data[0].ID != second.ID || list.Data[1].ID != first.ID {
		t.Fatalf("order = %s then %s, want newest first", list.Data[0].ID, list.Data[1].ID)
	}
	if list.Data[0].Items[0].LineTotal != 64000 || list.Data[0].Total != 64000 {
		t.Fatalf("newest order = %+v", list.Data[0])
	}

	got := getOrder(t, list.Data[0].ID)
	if got.ID != second.ID || got.Customer != "Second" {
		t.Fatalf("get = %+v", got)
	}
}

func TestGetOrderMissingAndInvalid(t *testing.T) {
	resetDB(t)

	missing := perform(t, http.MethodGet, "/api/orders/ord_01ma6tke4df6xtqnbmk61nkav9", "")
	assertError(t, missing, consts.StatusNotFound, httpapi.CodeNotFound)

	invalid := perform(t, http.MethodGet, "/api/orders/not-an-id", "")
	assertError(t, invalid, consts.StatusBadRequest, httpapi.CodeValidationError)
}

func TestCancelOrderRestoresStockOnce(t *testing.T) {
	resetDB(t)
	insertProduct(t, "SKU-001", "Kopi", 85000, 10, true)

	created := createOrder(t, `{"customer":"PT","items":[{"sku":"SKU-001","qty":4}]}`)
	assertProductStock(t, productIDBySKU(t, "SKU-001"), 6)

	cancelled := cancelOrder(t, created.ID)
	if cancelled.Status != "CANCELLED" || cancelled.CancelledAt == nil {
		t.Fatalf("cancel = %+v", cancelled)
	}
	assertProductStock(t, productIDBySKU(t, "SKU-001"), 10)
	assertOrderMovement(t, created.ID, "SKU-001", "in", 4)
	assertInventoryInvariant(t)

	second := perform(t, http.MethodPost, "/api/orders/"+created.ID+"/cancel", "")
	assertError(t, second, consts.StatusConflict, httpapi.CodeOrderAlreadyCanceled)
	assertProductStock(t, productIDBySKU(t, "SKU-001"), 10)
}

func TestConcurrentOrdersRespectStock(t *testing.T) {
	resetDB(t)
	const stock = 5
	insertProduct(t, "SKU-001", "Kopi", 85000, stock, true)

	results := runParallel(t, 3*stock, func(int) httpResult {
		return performConcurrent(http.MethodPost, "/api/orders", `{"customer":"Race","items":[{"sku":"SKU-001","qty":1}]}`)
	})

	created, conflict := 0, 0
	for _, result := range results {
		switch result.Code {
		case consts.StatusCreated:
			created++
		case consts.StatusConflict:
			conflict++
			assertError(t, result, consts.StatusConflict, httpapi.CodeInsufficientStock)
		default:
			t.Fatalf("status = %d body = %s", result.Code, result.Body.String())
		}
	}
	if created != stock || conflict != 2*stock {
		t.Fatalf("created = %d conflict = %d, want %d and %d", created, conflict, stock, 2*stock)
	}
	assertProductStock(t, productIDBySKU(t, "SKU-001"), 0)
	assertTableCount(t, "sales_orders", stock)
	assertInventoryInvariant(t)
}

func TestConcurrentOrdersOppositeSKUOrder(t *testing.T) {
	resetDB(t)
	insertProduct(t, "SKU-001", "Kopi", 85000, 20, true)
	insertProduct(t, "SKU-005", "Sambal", 32000, 20, true)

	results := runParallel(t, 20, func(i int) httpResult {
		body := `{"customer":"Race","items":[{"sku":"SKU-001","qty":1},{"sku":"SKU-005","qty":1}]}`
		if i%2 == 1 {
			body = `{"customer":"Race","items":[{"sku":"SKU-005","qty":1},{"sku":"SKU-001","qty":1}]}`
		}
		return performConcurrent(http.MethodPost, "/api/orders", body)
	})

	for _, result := range results {
		if result.Code != consts.StatusCreated {
			t.Fatalf("status = %d body = %s", result.Code, result.Body.String())
		}
	}
	assertProductStock(t, productIDBySKU(t, "SKU-001"), 0)
	assertProductStock(t, productIDBySKU(t, "SKU-005"), 0)
	assertInventoryInvariant(t)
}

func TestConcurrentCancelRestoresOnce(t *testing.T) {
	resetDB(t)
	insertProduct(t, "SKU-001", "Kopi", 85000, 10, true)
	created := createOrder(t, `{"customer":"PT","items":[{"sku":"SKU-001","qty":4}]}`)

	results := runParallel(t, 8, func(int) httpResult {
		return performConcurrent(http.MethodPost, "/api/orders/"+created.ID+"/cancel", "")
	})

	ok, conflict := 0, 0
	for _, result := range results {
		switch result.Code {
		case consts.StatusOK:
			ok++
		case consts.StatusConflict:
			conflict++
			assertError(t, result, consts.StatusConflict, httpapi.CodeOrderAlreadyCanceled)
		default:
			t.Fatalf("status = %d body = %s", result.Code, result.Body.String())
		}
	}
	if ok != 1 || conflict != 7 {
		t.Fatalf("ok = %d conflict = %d", ok, conflict)
	}
	assertProductStock(t, productIDBySKU(t, "SKU-001"), 10)
	assertInventoryInvariant(t)
}

type httpResult struct {
	Code int
	Body *bytes.Buffer
}

func perform(t *testing.T, method, path, body string) httpResult {
	t.Helper()
	return performConcurrent(method, path, body)
}

func performConcurrent(method, path, body string) httpResult {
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

func createOrder(t *testing.T, body string) dto.OrderResponse {
	t.Helper()
	result := perform(t, http.MethodPost, "/api/orders", body)
	if result.Code != consts.StatusCreated {
		t.Fatalf("create status = %d body = %s", result.Code, result.Body.String())
	}
	var order dto.OrderResponse
	decode(t, result.Body.Bytes(), &order)
	return order
}

func getOrder(t *testing.T, orderID string) dto.OrderResponse {
	t.Helper()
	result := perform(t, http.MethodGet, "/api/orders/"+orderID, "")
	if result.Code != consts.StatusOK {
		t.Fatalf("get status = %d body = %s", result.Code, result.Body.String())
	}
	var order dto.OrderResponse
	decode(t, result.Body.Bytes(), &order)
	return order
}

func cancelOrder(t *testing.T, orderID string) dto.OrderResponse {
	t.Helper()
	result := perform(t, http.MethodPost, "/api/orders/"+orderID+"/cancel", "")
	if result.Code != consts.StatusOK {
		t.Fatalf("cancel status = %d body = %s", result.Code, result.Body.String())
	}
	var order dto.OrderResponse
	decode(t, result.Body.Bytes(), &order)
	return order
}

func runParallel(t *testing.T, n int, fn func(int) httpResult) []httpResult {
	t.Helper()
	results := make([]httpResult, n)
	var wg sync.WaitGroup
	wg.Add(n)
	start := make(chan struct{})
	for i := 0; i < n; i++ {
		go func(i int) {
			defer wg.Done()
			<-start
			results[i] = fn(i)
		}(i)
	}
	close(start)
	done := make(chan struct{})
	go func() {
		wg.Wait()
		close(done)
	}()
	select {
	case <-done:
	case <-time.After(20 * time.Second):
		t.Fatal("concurrent requests timed out")
	}
	return results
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

func hasDetail(details []httpapi.Detail, field, code string) bool {
	for _, detail := range details {
		if detail.Field == field && detail.Code == code {
			return true
		}
	}
	return false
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
	if stock == 0 {
		return
	}
	movementID, err := id.New(id.Movement)
	if err != nil {
		t.Fatalf("movement id: %v", err)
	}
	_, err = testDB.Db.Exec(context.Background(), `
		INSERT INTO stock_movements (id, product_id, type, qty, note)
		VALUES ($1, $2, 'in', $3, 'initial stock')
	`, movementID, productID, stock)
	if err != nil {
		t.Fatalf("insert movement: %v", err)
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

func assertOrderMovement(t *testing.T, orderID, sku, movementType string, qty int32) {
	t.Helper()
	var gotType string
	var gotQty int32
	err := testDB.Db.QueryRow(context.Background(), `
		SELECT m.type, m.qty
		FROM stock_movements m
		JOIN products p ON p.id = m.product_id
		WHERE m.order_id = $1 AND p.sku = $2 AND m.type = $3
	`, orderID, sku, movementType).Scan(&gotType, &gotQty)
	if err != nil {
		t.Fatalf("order movement: %v", err)
	}
	if gotQty != qty {
		t.Fatalf("movement qty = %d, want %d", gotQty, qty)
	}
}

func assertTableCount(t *testing.T, table string, want int) {
	t.Helper()
	var count int
	query := fmt.Sprintf(`SELECT COUNT(*) FROM %s`, table)
	if err := testDB.Db.QueryRow(context.Background(), query).Scan(&count); err != nil {
		t.Fatalf("%s count: %v", table, err)
	}
	if count != want {
		t.Fatalf("%s count = %d, want %d", table, count, want)
	}
}

func assertInventoryInvariant(t *testing.T) {
	t.Helper()
	rows, err := testDB.Db.Query(context.Background(), `
		SELECT p.id, p.stock,
			COALESCE(SUM(CASE WHEN m.type = 'in' THEN m.qty ELSE 0 END), 0)
			- COALESCE(SUM(CASE WHEN m.type = 'out' THEN m.qty ELSE 0 END), 0) AS expected
		FROM products p
		LEFT JOIN stock_movements m ON m.product_id = p.id
		GROUP BY p.id, p.stock
	`)
	if err != nil {
		t.Fatalf("invariant query: %v", err)
	}
	defer rows.Close()
	for rows.Next() {
		var productID string
		var stock, expected int32
		if err := rows.Scan(&productID, &stock, &expected); err != nil {
			t.Fatalf("invariant scan: %v", err)
		}
		if stock != expected {
			t.Fatalf("product %s stock = %d, movements imply %d", productID, stock, expected)
		}
	}
	if err := rows.Err(); err != nil {
		t.Fatalf("invariant rows: %v", err)
	}
}
