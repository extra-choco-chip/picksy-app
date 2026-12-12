package main

import (
	"context"
	"database/sql"
	_ "embed"
	"fmt"
	"time"

	"github.com/lib/pq"
)

//go:embed schema.sql
var schema string

type database interface {
	QueryContext(context.Context, string, ...any) (*sql.Rows, error)
}

// The caller owns the transaction. Replaying the fixture never replaces observations.
func seed(ctx context.Context, tx *sql.Tx, c Catalogue) error {
	if _, err := tx.ExecContext(ctx, schema); err != nil {
		return err
	}
	for _, p := range c.Products {
		_, err := tx.ExecContext(ctx, `INSERT INTO products
 (id,name,brand,colour,material,style,category,rating,quality)
 VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) ON CONFLICT (id) DO NOTHING`,
			p.ID, p.Name, p.Brand, p.Colour, p.Material, p.Style, p.Category, p.Rating, p.Quality)
		if err != nil {
			return err
		}
		for _, o := range p.Offers {
			if _, err = tx.ExecContext(ctx, `INSERT INTO retailers(name)
 VALUES ($1) ON CONFLICT(name) DO NOTHING`, o.Store); err != nil {
				return err
			}
			_, err = tx.ExecContext(ctx, `INSERT INTO listings
 (id,product_id,retailer_id,seller,url,delivery_days,return_days)
 SELECT $1,$2,id,$3,$4,$5,$6 FROM retailers WHERE name=$7
 ON CONFLICT(id) DO NOTHING`, o.ID, p.ID, o.Seller, o.URL, o.Days, o.Returns, o.Store)
			if err != nil {
				return err
			}
			var same bool
			err = tx.QueryRowContext(ctx, `SELECT l.product_id=$2 AND r.name=$3 FROM listings l
 JOIN retailers r ON r.id=l.retailer_id WHERE l.id=$1`, o.ID, p.ID, o.Store).Scan(&same)
			if err != nil {
				return err
			}
			if !same {
				return fmt.Errorf("listing identity conflict: %s", o.ID)
			}
			_, err = tx.ExecContext(ctx, `INSERT INTO observations(listing_id,observed_at,price_inr,sizes)
 VALUES ($1,$2,$3,$4) ON CONFLICT (listing_id,observed_at) DO NOTHING`,
				o.ID, o.ObservedAt, o.Cost, pq.Array(o.Sizes))
			if err != nil {
				return err
			}
		}
	}
	return nil
}

func initialize(db *sql.DB, c Catalogue) error {
	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()
	tx, err := db.BeginTx(ctx, nil)
	if err != nil {
		return err
	}
	defer tx.Rollback()
	if err = seed(ctx, tx, c); err != nil {
		return err
	}
	return tx.Commit()
}

// Filter stock after choosing each listing's latest row. Otherwise an older
// in-stock observation could bring a sold-out listing back into the results.
const currentOffers = `
 SELECT p.id,p.name,p.brand,p.colour,p.material,p.style,p.category,p.rating,p.quality,
 l.id,r.name,l.seller,l.url,l.delivery_days,l.return_days,
 current_stock.observed_at,current_stock.price_inr,current_stock.sizes
 FROM products p JOIN listings l ON l.product_id=p.id
 JOIN retailers r ON r.id=l.retailer_id
 JOIN LATERAL (
 SELECT observed_at,price_inr,sizes FROM observations
 WHERE listing_id=l.id ORDER BY observed_at DESC LIMIT 1
 ) current_stock ON cardinality(current_stock.sizes)>0
 ORDER BY p.id,current_stock.price_inr,l.id`

func readCatalogue(ctx context.Context, db database) (Catalogue, error) {
	c := Catalogue{Currency: "INR", Source: "mock", Products: []Product{}}
	rows, err := db.QueryContext(ctx, currentOffers)
	if err != nil {
		return c, err
	}
	defer rows.Close()
	for rows.Next() {
		var p Product
		var o Offer
		err = rows.Scan(&p.ID, &p.Name, &p.Brand, &p.Colour, &p.Material, &p.Style, &p.Category, &p.Rating, &p.Quality,
			&o.ID, &o.Store, &o.Seller, &o.URL, &o.Days, &o.Returns, &o.ObservedAt, &o.Cost, pq.Array(&o.Sizes))
		if err != nil {
			return c, err
		}
		o.ObservedAt = o.ObservedAt.UTC()
		n := len(c.Products)
		if n == 0 || c.Products[n-1].ID != p.ID {
			p.Price = o.Cost
			c.Products = append(c.Products, p)
		}
		item := &c.Products[len(c.Products)-1]
		item.Offers = append(item.Offers, o)
	}
	return c, rows.Err()
}
