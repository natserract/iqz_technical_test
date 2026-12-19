package dtos

// ListProductsQueryDTO is the parsed GET /api/products query.
type ListProductsQueryDTO struct {
	Search   string
	Page     int
	Limit    int
	Status   string
	LowStock bool
}
