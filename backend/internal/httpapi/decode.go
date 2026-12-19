package httpapi

import (
	"bytes"
	"errors"
	"io"
	"regexp"
	"strings"

	"github.com/goccy/go-json"
)

// MaxBodyBytes is the StockFlow /api request body cap (1 MiB).
const MaxBodyBytes = 1 << 20

var unknownFieldPattern = regexp.MustCompile(`unknown field "([^"]+)"`)

// DecodeJSON reads one JSON value into dst. dst must be a pointer to a struct.
// Unknown fields become VALIDATION_ERROR. Other decode failures become INVALID_JSON.
func DecodeJSON(body []byte, dst any) *Error {
	if len(body) > MaxBodyBytes {
		return InvalidJSON("Request body exceeds 1 MB")
	}
	if len(bytes.TrimSpace(body)) == 0 {
		return InvalidJSON(msgInvalidJSON)
	}

	dec := json.NewDecoder(bytes.NewReader(body))
	dec.DisallowUnknownFields()
	if err := dec.Decode(dst); err != nil {
		return classifyDecodeError(err)
	}

	var extra json.RawMessage
	if err := dec.Decode(&extra); err != io.EOF {
		return InvalidJSON(msgInvalidJSON)
	}
	return nil
}

func classifyDecodeError(err error) *Error {
	var typeErr *json.UnmarshalTypeError
	if errors.As(err, &typeErr) {
		return InvalidJSON(msgInvalidJSON)
	}

	msg := err.Error()
	if match := unknownFieldPattern.FindStringSubmatch(msg); len(match) == 2 {
		field := match[1]
		return Validation([]Detail{{
			Field:   field,
			Code:    DetailNotAllowed,
			Message: "This field cannot be set here.",
		}})
	}

	if errors.Is(err, io.EOF) || errors.Is(err, io.ErrUnexpectedEOF) || strings.Contains(msg, "unexpected EOF") {
		return InvalidJSON(msgInvalidJSON)
	}
	return InvalidJSON(msgInvalidJSON)
}
