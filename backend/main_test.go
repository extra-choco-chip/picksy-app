package main

import (
	"context"
	"encoding/json"
	"io"
	"net/http"
	"net/http/httptest"
	"slices"
	"testing"
)

func TestCatalogue(t *testing.T) {
	c, err := loadCatalogue()
	if err != nil {
		t.Fatal(err)
	}
	server := httptest.NewServer(routes(func(context.Context) (Catalogue, error) { return c, nil }, ""))
	defer server.Close()
	for _, tc := range []struct {
		method, path string
		status       int
	}{
		{"GET", "/api/v1/catalogue", 200}, {"HEAD", "/api/v1/catalogue", 200}, {"POST", "/api/v1/catalogue", 405}, {"GET", "/api/v1/missing", 404},
	} {
		t.Run(tc.method+tc.path, func(t *testing.T) {
			req, err := http.NewRequest(tc.method, server.URL+tc.path, nil)
			if err != nil {
				t.Fatal(err)
			}
			res, err := server.Client().Do(req)
			if err != nil {
				t.Fatal(err)
			}
			defer res.Body.Close()
			if res.StatusCode != tc.status {
				t.Fatalf("got %d", res.StatusCode)
			}
			if tc.status != 200 {
				return
			}
			if res.Header.Get("Content-Type") != "application/json" {
				t.Fatal("expected JSON")
			}
			if tc.method == "HEAD" {
				b, err := io.ReadAll(res.Body)
				if err != nil || len(b) != 0 {
					t.Fatal("expected empty HEAD")
				}
				return
			}
			var result Catalogue
			if err := json.NewDecoder(res.Body).Decode(&result); err != nil {
				t.Fatal(err)
			}
			if len(result.Products) != 16 || result.Currency != "INR" {
				t.Fatal("incomplete response")
			}
			top := result.Products[0]
			if len(top.Offers) != 3 {
				t.Fatal("expected three offers")
			}
			for _, x := range []struct {
				size   string
				budget int
				store  string
			}{
				{"XS", 1000, ""}, {"XS", 1100, "AJIO"}, {"M", 900, "Myntra"}, {"XL", 2000, ""},
			} {
				got := ""
				for _, o := range top.Offers {
					if o.Cost <= x.budget && slices.Contains(o.Sizes, x.size) {
						got = o.Store
						break
					}
				}
				if got != x.store {
					t.Errorf("%+v got %q", x, got)
				}
			}
		})
	}
}

func TestUnavailableCatalogue(t *testing.T) {
	handler := routes(func(context.Context) (Catalogue, error) { return Catalogue{}, context.DeadlineExceeded }, "")
	response := httptest.NewRecorder()
	handler.ServeHTTP(response, httptest.NewRequest(http.MethodGet, "/api/v1/catalogue", nil))
	if response.Code != http.StatusServiceUnavailable {
		t.Fatalf("expected 503, got %d", response.Code)
	}
}
