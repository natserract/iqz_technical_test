package httpapi

import (
	"encoding/json"
	"net/http"
	"testing"

	"github.com/cloudwego/hertz/pkg/app"
	"github.com/cloudwego/hertz/pkg/protocol/consts"
)

func TestEnvelopeCodes(t *testing.T) {
	t.Parallel()

	cases := []struct {
		name   string
		err    *Error
		status int
		code   string
	}{
		{name: "invalid json", err: InvalidJSON(""), status: http.StatusBadRequest, code: CodeInvalidJSON},
		{name: "validation", err: Validation([]Detail{{Field: "sku", Code: DetailRequired, Message: "sku is required"}}), status: http.StatusBadRequest, code: CodeValidationError},
		{name: "not found", err: NotFound(""), status: http.StatusNotFound, code: CodeNotFound},
		{name: "internal", err: InternalError(), status: http.StatusInternalServerError, code: CodeInternal},
	}

	for _, tc := range cases {
		t.Run(tc.name, func(t *testing.T) {
			t.Parallel()
			c := app.NewContext(0)
			Write(c, tc.err)
			if got := c.Response.StatusCode(); got != tc.status {
				t.Fatalf("status = %d, want %d", got, tc.status)
			}
			var payload Envelope
			if err := json.Unmarshal(c.Response.Body(), &payload); err != nil {
				t.Fatalf("decode response: %v", err)
			}
			if payload.Error.Code != tc.code {
				t.Fatalf("code = %q, want %q", payload.Error.Code, tc.code)
			}
			if payload.Error.Message == "" {
				t.Fatal("message is empty")
			}
		})
	}
}

func TestDecodeJSON(t *testing.T) {
	t.Parallel()

	type sample struct {
		Price *int64 `json:"price"`
	}

	t.Run("ok", func(t *testing.T) {
		t.Parallel()
		var dst sample
		if err := DecodeJSON([]byte(`{"price":85000}`), &dst); err != nil {
			t.Fatalf("unexpected error: %v", err)
		}
		if dst.Price == nil || *dst.Price != 85000 {
			t.Fatalf("price = %v", dst.Price)
		}
	})

	t.Run("unknown field", func(t *testing.T) {
		t.Parallel()
		var dst sample
		err := DecodeJSON([]byte(`{"price":1,"stock":2}`), &dst)
		if err == nil {
			t.Fatal("expected error")
		}
		if err.Payload.Error.Code != CodeValidationError {
			t.Fatalf("code = %s", err.Payload.Error.Code)
		}
		if len(err.Payload.Error.Details) != 1 || err.Payload.Error.Details[0].Field != "stock" {
			t.Fatalf("details = %#v", err.Payload.Error.Details)
		}
		if err.Payload.Error.Details[0].Code != DetailNotAllowed {
			t.Fatalf("detail code = %s", err.Payload.Error.Details[0].Code)
		}
	})

	t.Run("wrong type", func(t *testing.T) {
		t.Parallel()
		var dst sample
		err := DecodeJSON([]byte(`{"price":"85000"}`), &dst)
		if err == nil || err.Payload.Error.Code != CodeInvalidJSON {
			t.Fatalf("err = %#v", err)
		}
	})

	t.Run("float price", func(t *testing.T) {
		t.Parallel()
		var dst sample
		err := DecodeJSON([]byte(`{"price":1.5}`), &dst)
		if err == nil || err.Payload.Error.Code != CodeInvalidJSON {
			t.Fatalf("err = %#v", err)
		}
	})

	t.Run("malformed", func(t *testing.T) {
		t.Parallel()
		var dst sample
		err := DecodeJSON([]byte(`{`), &dst)
		if err == nil || err.Payload.Error.Code != CodeInvalidJSON {
			t.Fatalf("err = %#v", err)
		}
	})

	t.Run("too large", func(t *testing.T) {
		t.Parallel()
		body := make([]byte, MaxBodyBytes+1)
		for i := range body {
			body[i] = 'a'
		}
		var dst sample
		err := DecodeJSON(body, &dst)
		if err == nil || err.Payload.Error.Code != CodeInvalidJSON {
			t.Fatalf("err = %#v", err)
		}
	})
}

func TestWriteSetsJSONStatus(t *testing.T) {
	t.Parallel()
	c := app.NewContext(0)
	Write(c, NotFound("missing"))
	if c.Response.StatusCode() != consts.StatusNotFound {
		t.Fatalf("status = %d", c.Response.StatusCode())
	}
}
