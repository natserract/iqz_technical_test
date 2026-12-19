package app

import (
	"os"
	"testing"

	"iqz-technical-test/pkg/testutil"
)

func TestMain(m *testing.M) {
	code := m.Run()
	testutil.TeardownTestDB()
	os.Exit(code)
}
