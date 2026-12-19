package dtos

// CreateOrderResult is the HTTP outcome of POST /api/orders, including idempotent replay.
type CreateOrderResult struct {
	Status   int
	Body     []byte
	Replayed bool
}
