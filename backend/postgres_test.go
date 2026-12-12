package main

import (
	"context"
	"database/sql"
	"os"
	"reflect"
	"testing"
	"time"
)

func TestPostgresCatalogue(t *testing.T) {
	url := os.Getenv("PICKSY_TEST_DATABASE_URL")
	if url == "" {
		t.Skip("set PICKSY_TEST_DATABASE_URL for PostgreSQL integration tests")
	}
	db, err := sql.Open("postgres", url)
	if err != nil {
		t.Fatal(err)
	}
	defer db.Close()
	ctx, cancel := context.WithTimeout(context.Background(), 20*time.Second)
	defer cancel()
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		t.Fatal(err)
	}
	defer tx.Rollback()
	// Keep every test write inside an isolated, rolled-back schema.
	exec := func(query string, args ...any) {
		t.Helper()
		if _, err := tx.ExecContext(ctx, query, args...); err != nil {
			t.Fatal(err)
		}
	}
	exec("CREATE SCHEMA picksy_integration_test")
	exec("SET LOCAL search_path TO picksy_integration_test")
	sample, err := loadCatalogue()
	if err != nil {
		t.Fatal(err)
	}
	load := func() Catalogue {
		t.Helper()
		c, err := readCatalogue(ctx, tx)
		if err != nil {
			t.Fatal(err)
		}
		return c
	}
	if err := seed(ctx, tx, sample); err != nil {
		t.Fatal(err)
	}
	if !reflect.DeepEqual(load(), sample) {
		t.Fatal("snapshot changed during database round trip")
	}
	listing := sample.Products[0].Offers[0]
	exec(`INSERT INTO observations VALUES ($1,$2,799,ARRAY['XS'])`, listing.ID, listing.ObservedAt.Add(time.Hour))
	if err := seed(ctx, tx, sample); err != nil {
		t.Fatal(err)
	}
	top := load().Products[0]
	if top.ID != 0 || top.Price != 799 || top.Offers[0].ID != listing.ID || !reflect.DeepEqual(top.Offers[0].Sizes, []string{"XS"}) {
		t.Fatal("price or stock update lost")
	}
	var n int
	if err := tx.QueryRowContext(ctx, "SELECT count(*) FROM observations WHERE listing_id=$1", listing.ID).Scan(&n); err != nil || n != 2 {
		t.Fatalf("history count %d, error %v", n, err)
	}
	exec(`INSERT INTO observations VALUES ($1,$2,799,'{}')`, listing.ID, listing.ObservedAt.Add(2*time.Hour))
	top = load().Products[0]
	if top.Price != 1049 || len(top.Offers) != 2 {
		t.Fatal("stale listing returned")
	}
	exec(`INSERT INTO observations SELECT id,$1,799,'{}' FROM listings WHERE product_id=0`, listing.ObservedAt.Add(3*time.Hour))
	remaining := load().Products
	if len(remaining) != 15 || remaining[0].ID != 1 {
		t.Fatal("sold-out garment shifted identifiers")
	}
	exec(`INSERT INTO observations VALUES ($1,$2,899,ARRAY['M'])`, listing.ID, listing.ObservedAt.Add(4*time.Hour))
	h, err := readHistory(ctx, tx, listing.ObservedAt.Add(5*time.Hour))
	if err != nil {
		t.Fatal(err)
	}
	points := h.Series[0]
	if len(points) != 5 || points[1].Prices["XS"] != 799 || points[2].Prices["any"] != 1049 || len(points[3].Prices) != 0 || points[4].Prices["M"] != 899 {
		t.Fatalf("history: %+v", points)
	}
	if got := load().Products[0]; got.ID != 0 || got.Offers[0].ID != listing.ID {
		t.Fatal("restock changed identity")
	}

	t.Run("retailer updates", func(t *testing.T) {
		changes := []update{{"15-flipkart", listing.ObservedAt.Add(time.Hour), 799, []string{}}, {"4-flipkart", listing.ObservedAt.Add(time.Hour), 849, []string{"XS", "M"}}}
		if _, err := applyUpdates(ctx, tx, "AJIO", changes); err == nil {
			t.Fatal("cross-retailer write accepted")
		}
		exec("SAVEPOINT preview")
		if n, err := applyUpdates(ctx, tx, "Flipkart", changes); err != nil || n != 2 {
			t.Fatal(n, err)
		}
		if n, err := applyUpdates(ctx, tx, "Flipkart", changes); err != nil || n != 0 {
			t.Fatal("replay", n, err)
		}
		got := load()
		if got.Products[4].Price != 849 || len(got.Products[15].Offers) != 2 {
			t.Fatal("incorrect catalogue after updates")
		}
		exec("ROLLBACK TO SAVEPOINT preview")
		if load().Products[4].Price != 949 {
			t.Fatal("preview persisted")
		}
		changes[1].at = listing.ObservedAt
		if _, err := applyUpdates(ctx, tx, "Flipkart", changes); err == nil {
			t.Fatal("conflict accepted")
		}
		exec("ROLLBACK TO SAVEPOINT preview")
		if len(load().Products[15].Offers) != 3 {
			t.Fatal("partial batch persisted")
		}
		changes[1].at = listing.ObservedAt.Add(-time.Hour)
		if _, err := applyUpdates(ctx, tx, "Flipkart", changes[1:]); err == nil {
			t.Fatal("stale feed accepted")
		}
	})
}
