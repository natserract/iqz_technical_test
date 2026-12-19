package reports_test

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"os"
	"testing"
	"time"
	_ "time/tzdata"

	"github.com/cloudwego/hertz/pkg/app/server"
	"github.com/cloudwego/hertz/pkg/common/ut"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
	"iqz-technical-test/config"
	"iqz-technical-test/internal/common/httpapi"
	"iqz-technical-test/internal/common/id"
	"iqz-technical-test/internal/reports/configuration"
	"iqz-technical-test/internal/reports/contracts/params"
	dailydtos "iqz-technical-test/internal/reports/features/get_daily_sales/v1/dtos"
	dailyendpoints "iqz-technical-test/internal/reports/features/get_daily_sales/v1/endpoints"
	summarydtos "iqz-technical-test/internal/reports/features/get_summary/v1/dtos"
	summaryendpoints "iqz-technical-test/internal/reports/features/get_summary/v1/endpoints"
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
	cfg := &config.Config{ReportTimezone: "Asia/Jakarta"}
	if err := configuration.ConfigureMediator(cfg, db, querier); err != nil {
		fmt.Fprintf(os.Stderr, "mediatr: %v\n", err)
		os.Exit(1)
	}

	engine = server.Default()
	api := engine.Group("/api")
	routeParams := params.ReportsRouteParams{
		Cfg:      cfg,
		Logger:   logger.NewLogger("error", "test"),
		APIGroup: api,
		DB:       db,
		Querier:  querier,
	}
	hertz.RegisterEndpoints([]contracts.Endpoint{
		dailyendpoints.NewGetDailySalesEndpoint(routeParams),
		summaryendpoints.NewGetSummaryEndpoint(routeParams),
	})

	code := m.Run()
	testutil.TeardownTestDB()
	os.Exit(code)
}

func TestGetDailySalesMissingDate(t *testing.T) {
	resetDB(t)
	result := perform(t, http.MethodGet, "/api/reports/daily-sales", "")
	assertError(t, result, consts.StatusBadRequest, httpapi.CodeValidationError)
}

func TestGetDailySalesInvalidDate(t *testing.T) {
	resetDB(t)
	result := perform(t, http.MethodGet, "/api/reports/daily-sales?date=19-12-2026", "")
	assertError(t, result, consts.StatusBadRequest, httpapi.CodeValidationError)
}

func TestGetDailySalesEmptyDay(t *testing.T) {
	resetDB(t)
	report := getDailySales(t, "2026-12-19")
	if report.Date != "2026-12-19" || report.Timezone != "Asia/Jakarta" {
		t.Fatalf("report identity = %+v", report)
	}
	if report.OrderCount != 0 || report.ItemsSold != 0 || report.TotalSales != 0 || report.CancelledCount != 0 {
		t.Fatalf("empty report = %+v", report)
	}
}

func TestGetDailySalesMixedCreatedAndCancelled(t *testing.T) {
	resetDB(t)
	productID := insertProduct(t, "SKU-RPT", "Report Item", 1000, 20, true)
	createdAt := time.Date(2026, 12, 19, 10, 0, 0, 0, jakarta(t))

	insertOrder(t, productID, "CREATED", createdAt, 2, 1000)
	insertOrder(t, productID, "CREATED", createdAt.Add(time.Hour), 1, 1000)
	insertOrder(t, productID, "CANCELLED", createdAt.Add(2*time.Hour), 3, 1000)

	report := getDailySales(t, "2026-12-19")
	if report.OrderCount != 2 {
		t.Fatalf("order_count = %d, want 2", report.OrderCount)
	}
	if report.ItemsSold != 3 {
		t.Fatalf("items_sold = %d, want 3", report.ItemsSold)
	}
	if report.TotalSales != 3000 {
		t.Fatalf("total_sales = %d, want 3000", report.TotalSales)
	}
	if report.CancelledCount != 1 {
		t.Fatalf("cancelled_count = %d, want 1", report.CancelledCount)
	}
}

func TestGetDailySalesJakartaMidnightBoundary(t *testing.T) {
	resetDB(t)
	productID := insertProduct(t, "SKU-MID", "Midnight Item", 1500, 10, true)
	loc := jakarta(t)

	insertOrder(t, productID, "CREATED", time.Date(2026, 12, 18, 23, 59, 59, 0, loc), 1, 1500)
	insertOrder(t, productID, "CREATED", time.Date(2026, 12, 19, 0, 0, 0, 0, loc), 2, 1500)

	previous := getDailySales(t, "2026-12-18")
	if previous.OrderCount != 1 || previous.ItemsSold != 1 || previous.TotalSales != 1500 {
		t.Fatalf("2026-12-18 report = %+v", previous)
	}

	current := getDailySales(t, "2026-12-19")
	if current.OrderCount != 1 || current.ItemsSold != 2 || current.TotalSales != 3000 {
		t.Fatalf("2026-12-19 report = %+v", current)
	}
}

func TestGetSummary(t *testing.T) {
	resetDB(t)

	empty := getSummary(t)
	if empty.TotalProducts != 0 || empty.ActiveProducts != 0 || empty.TotalStockValue != 0 || empty.LowStockCount != 0 {
		t.Fatalf("empty summary = %+v", empty)
	}

	insertProduct(t, "SKU-AAA", "Kopi Summary", 1000, 12, true)
	teaID := insertProduct(t, "SKU-BBB", "Teh Summary", 2500, 4, true)
	insertProduct(t, "SKU-CCC", "Hidden Summary", 4000, 8, false)

	mixed := getSummary(t)
	if mixed.TotalProducts != 3 || mixed.ActiveProducts != 2 || mixed.LowStockCount != 2 {
		t.Fatalf("mixed summary = %+v", mixed)
	}
	if mixed.TotalStockValue != 1000*12+2500*4+4000*8 {
		t.Fatalf("stock value = %d", mixed.TotalStockValue)
	}

	_, err := testDB.Db.Exec(context.Background(), `
		UPDATE products SET stock = stock + 8 WHERE id = $1
	`, teaID)
	if err != nil {
		t.Fatalf("adjust stock: %v", err)
	}

	after := getSummary(t)
	if after.TotalProducts != 3 || after.ActiveProducts != 2 || after.LowStockCount != 1 {
		t.Fatalf("adjusted summary = %+v", after)
	}
	if after.TotalStockValue != 1000*12+2500*12+4000*8 {
		t.Fatalf("adjusted stock value = %d", after.TotalStockValue)
	}
}

func jakarta(t *testing.T) *time.Location {
	t.Helper()
	loc, err := time.LoadLocation("Asia/Jakarta")
	if err != nil {
		t.Fatalf("jakarta: %v", err)
	}
	return loc
}

func getDailySales(t *testing.T, date string) dailydtos.GetDailySalesResponseDTO {
	t.Helper()
	result := perform(t, http.MethodGet, "/api/reports/daily-sales?date="+date, "")
	if result.Code != consts.StatusOK {
		t.Fatalf("daily-sales status = %d body = %s", result.Code, result.Body.String())
	}
	var report dailydtos.GetDailySalesResponseDTO
	decode(t, result.Body.Bytes(), &report)
	return report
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

func insertProduct(t *testing.T, sku, name string, price int64, stock int32, active bool) string {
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
	return productID
}

func insertOrder(t *testing.T, productID, status string, createdAt time.Time, qty int32, unitPrice int64) {
	t.Helper()
	orderID, err := id.New(id.Order)
	if err != nil {
		t.Fatalf("order id: %v", err)
	}
	itemID, err := id.New(id.OrderItem)
	if err != nil {
		t.Fatalf("item id: %v", err)
	}

	total := int64(qty) * unitPrice
	var cancelledAt any
	if status == "CANCELLED" {
		cancelledAt = createdAt.Add(time.Minute)
	}

	_, err = testDB.Db.Exec(context.Background(), `
		INSERT INTO sales_orders (id, customer, status, total, created_at, cancelled_at)
		VALUES ($1, 'Report Fixture', $2, $3, $4, $5)
	`, orderID, status, total, createdAt, cancelledAt)
	if err != nil {
		t.Fatalf("insert order: %v", err)
	}

	var sku string
	if err := testDB.Db.QueryRow(context.Background(), `SELECT sku FROM products WHERE id = $1`, productID).Scan(&sku); err != nil {
		t.Fatalf("product sku: %v", err)
	}
	_, err = testDB.Db.Exec(context.Background(), `
		INSERT INTO sales_order_items (id, order_id, product_id, sku, qty, unit_price)
		VALUES ($1, $2, $3, $4, $5, $6)
	`, itemID, orderID, productID, sku, qty, unitPrice)
	if err != nil {
		t.Fatalf("insert item: %v", err)
	}
}
