package main

import (
	"context"
	"database/sql"
	"github.com/lib/pq"
	"time"
)

// Each point contains the best available prices after all observations at
// that instant. Missing sizes are sold out. An empty map means no stock.
type PricePoint struct {
	At     time.Time      `json:"at"`
	Prices map[string]int `json:"prices"`
}
type History struct {
	AsOf   time.Time            `json:"asOf"`
	Series map[int][]PricePoint `json:"series"`
}
type observation struct {
	product int
	listing string
	at      time.Time
	price   int
	sizes   []string
}

func minimums(latest map[string]observation) map[string]int {
	prices := map[string]int{}
	for _, o := range latest {
		for _, size := range o.sizes {
			for _, key := range []string{"any", size} {
				if prices[key] == 0 || prices[key] > o.price {
					prices[key] = o.price
				}
			}
		}
	}
	return prices
}

// Rows arrive ordered by product, time and listing. Carry the last known
// state of each other retailer forward instead of averaging store prices.
func timeline(rows []observation, now time.Time) History {
	h := History{AsOf: now.UTC(), Series: map[int][]PricePoint{}}
	latest := map[string]observation{}
	for i, r := range rows {
		if i == 0 || rows[i-1].product != r.product {
			latest = map[string]observation{}
		}
		latest[r.listing] = r
		if i+1 < len(rows) && rows[i+1].product == r.product && rows[i+1].at.Equal(r.at) {
			continue
		}
		if r.at.Before(now.Add(-90 * 24 * time.Hour)) {
			h.Series[r.product] = nil
		}
		h.Series[r.product] = append(h.Series[r.product], PricePoint{r.at.UTC(), minimums(latest)})
	}
	return h
}

// One older observation per listing establishes the baseline at the edge
// of the window. The client excludes those rows from displayed statistics.
const historySQL = `
WITH baseline AS (
 SELECT DISTINCT ON (listing_id) listing_id,observed_at,price_inr,sizes
 FROM observations WHERE observed_at < $1
 ORDER BY listing_id,observed_at DESC
), recent AS (
 SELECT listing_id,observed_at,price_inr,sizes FROM observations WHERE observed_at >= $1
 UNION ALL SELECT * FROM baseline
)
SELECT l.product_id,o.listing_id,o.observed_at,o.price_inr,o.sizes
 FROM recent o JOIN listings l ON l.id=o.listing_id
 ORDER BY l.product_id,o.observed_at,o.listing_id`

func readHistory(ctx context.Context, db database, now time.Time) (History, error) {
	rows, err := db.QueryContext(ctx, historySQL, now.Add(-90*24*time.Hour))
	if err != nil {
		return History{}, err
	}
	defer rows.Close()
	var observations []observation
	for rows.Next() {
		var o observation
		if err := rows.Scan(&o.product, &o.listing, &o.at, &o.price, pq.Array(&o.sizes)); err != nil {
			return History{}, err
		}
		observations = append(observations, o)
	}
	if err := rows.Err(); err != nil {
		return History{}, err
	}
	return timeline(observations, now), nil
}

// Current offers and history must reflect the same committed import.
func monitoredCatalogue(ctx context.Context, db *sql.DB) (Catalogue, error) {
	tx, err := db.BeginTx(ctx, &sql.TxOptions{Isolation: sql.LevelRepeatableRead, ReadOnly: true})
	if err != nil {
		return Catalogue{}, err
	}
	defer tx.Rollback()
	c, err := readCatalogue(ctx, tx)
	if err != nil {
		return Catalogue{}, err
	}
	h, err := readHistory(ctx, tx, time.Now())
	if err != nil {
		return Catalogue{}, err
	}
	c.History = &h
	return c, tx.Commit()
}
