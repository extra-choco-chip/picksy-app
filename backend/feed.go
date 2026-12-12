package main

import (
	"context"
	"database/sql"
	"encoding/csv"
	"fmt"
	"io"
	"os"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/lib/pq"
)

type update struct {
	listing string
	at      time.Time
	price   int
	sizes   []string
}

func readCSV(r io.Reader, header []string, visit func([]string) error) error {
	reader := csv.NewReader(r)
	fields, err := reader.Read()
	if err != nil || !slices.Equal(fields, header) {
		return fmt.Errorf("expected header %s", strings.Join(header, ","))
	}
	for n := 1; ; n++ {
		row, err := reader.Read()
		if err == io.EOF {
			if n == 1 {
				return fmt.Errorf("empty input")
			}
			return nil
		}
		if err != nil {
			return err
		}
		if n > 10000 {
			return fmt.Errorf("limit of 10000 records exceeded")
		}
		if err = visit(row); err != nil {
			return fmt.Errorf("record %d: %w", n, err)
		}
	}
}

// The operator supplies the mapping separately. Feed rows cannot choose a
// Picksy listing, change a product identity or overwrite another retailer.
func parseUpdates(mapping, feed io.Reader, retailer string, now time.Time) ([]update, error) {
	links := map[string]string{}
	listings := map[string]bool{}
	err := readCSV(mapping, []string{"retailer", "sku", "listing_id"}, func(row []string) error {
		sku, id := row[1], row[2]
		if retailer == "" || row[0] != retailer || strings.TrimSpace(sku) == "" || id == "" || links[sku] != "" || listings[id] {
			return fmt.Errorf("invalid or ambiguous mapping")
		}
		links[sku] = id
		listings[id] = true
		return nil
	})
	if err != nil {
		return nil, fmt.Errorf("mapping: %w", err)
	}
	var changes []update
	seen := map[string]bool{}
	order := []string{"XS", "S", "M", "L", "XL"}
	err = readCSV(feed, []string{"sku", "observed_at", "price_inr", "sizes"}, func(row []string) error {
		id := links[row[0]]
		if id == "" || seen[id] {
			return fmt.Errorf("unknown or repeated SKU")
		}
		seen[id] = true
		at, err := time.Parse(time.RFC3339, row[1])
		if err != nil || at.After(now) || at.Nanosecond() != 0 || at.Year() < 1 {
			return fmt.Errorf("expected a past or current RFC3339 timestamp in whole seconds")
		}
		cost, err := strconv.ParseUint(row[2], 10, 31)
		if err != nil || cost == 0 {
			return fmt.Errorf("expected positive whole rupees")
		}
		sizes := []string{}
		if row[3] != "" {
			for _, size := range strings.Split(row[3], "|") {
				if !slices.Contains(order, size) || slices.Contains(sizes, size) {
					return fmt.Errorf("invalid or repeated size")
				}
				sizes = append(sizes, size)
			}
		}
		slices.SortFunc(sizes, func(a, b string) int { return slices.Index(order, a) - slices.Index(order, b) })
		changes = append(changes, update{id, at.UTC(), int(cost), sizes})
		return nil
	})
	if err != nil {
		return nil, fmt.Errorf("feed: %w", err)
	}
	slices.SortFunc(changes, func(a, b update) int { return strings.Compare(a.listing, b.listing) })
	return changes, nil
}

func applyUpdates(ctx context.Context, tx *sql.Tx, retailer string, changes []update) (int, error) {
	inserted := 0
	for _, u := range changes {
		var id string
		err := tx.QueryRowContext(ctx, `SELECT l.id FROM listings l JOIN retailers r ON l.retailer_id=r.id
 WHERE l.id=$1 AND r.name=$2 FOR UPDATE OF l`, u.listing, retailer).Scan(&id)
		if err == sql.ErrNoRows {
			return 0, fmt.Errorf("listing %s does not belong to specified retailer", u.listing)
		}
		if err != nil {
			return 0, err
		}
		var last time.Time
		var price int
		var sizes []string
		err = tx.QueryRowContext(ctx, `SELECT observed_at,price_inr,sizes FROM observations
 WHERE listing_id=$1 ORDER BY observed_at DESC LIMIT 1`, id).Scan(&last, &price, pq.Array(&sizes))
		if err != nil && err != sql.ErrNoRows {
			return 0, err
		}
		if err == nil && !u.at.After(last) {
			if u.at.Equal(last) && price == u.price && slices.Equal(sizes, u.sizes) {
				continue
			}
			return 0, fmt.Errorf("stale or conflicting observation for %s", id)
		}
		_, err = tx.ExecContext(ctx, `INSERT INTO observations(listing_id,observed_at,price_inr,sizes) VALUES ($1,$2,$3,$4)`, id, u.at, u.price, pq.Array(u.sizes))
		if err != nil {
			return 0, err
		}
		inserted++
	}
	return inserted, nil
}

func importCSV(db *sql.DB, retailer, mappingPath, feedPath string, commit bool) error {
	mapping, err := os.Open(mappingPath)
	if err != nil {
		return err
	}
	defer mapping.Close()
	feed, err := os.Open(feedPath)
	if err != nil {
		return err
	}
	defer feed.Close()
	changes, err := parseUpdates(mapping, feed, retailer, time.Now())
	if err != nil {
		return err
	}
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	n, err := applyUpdates(ctx, tx, retailer, changes)
	if err != nil {
		return err
	}
	mode := "dry run, rolled back"
	if commit {
		if err := tx.Commit(); err != nil {
			return err
		}
		mode = "committed"
	} else if err := tx.Rollback(); err != nil {
		return err
	}
	fmt.Printf("%s: %d new observations, %d unchanged (%s)\n", retailer, n, len(changes)-n, mode)
	return nil
}
