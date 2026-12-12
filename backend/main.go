package main

import (
	"context"
	"database/sql"
	"embed"
	"encoding/json"
	"flag"
	"fmt"
	"log"
	"net/http"
	"os"
	"path/filepath"
	"time"
)

//go:embed catalogue.json
var assets embed.FS

type Catalogue struct {
	History  *History  `json:"history,omitempty"`
	Currency string    `json:"currency"`
	Source   string    `json:"source"`
	Products []Product `json:"products"`
}
type Product struct {
	ID       int     `json:"id"`
	Name     string  `json:"name"`
	Brand    string  `json:"brand"`
	Price    int     `json:"price"`
	Colour   string  `json:"colour"`
	Material string  `json:"material"`
	Style    string  `json:"style"`
	Category string  `json:"category"`
	Rating   float64 `json:"rating"`
	Quality  int     `json:"quality"`
	Offers   []Offer `json:"offers"`
}
type Offer struct {
	ID         string    `json:"id"`
	Store      string    `json:"store"`
	Seller     string    `json:"seller"`
	URL        string    `json:"url"`
	Cost       int       `json:"cost"`
	Days       int       `json:"days"`
	Returns    int       `json:"returns"`
	Sizes      []string  `json:"sizes"`
	ObservedAt time.Time `json:"observedAt"`
}

func loadCatalogue() (Catalogue, error) {
	var c Catalogue
	raw, err := assets.ReadFile("catalogue.json")
	if err != nil {
		return c, err
	}
	if err = json.Unmarshal(raw, &c); err != nil {
		return c, err
	}
	if c.Currency != "INR" || c.Source != "mock" || len(c.Products) == 0 {
		return c, fmt.Errorf("invalid catalogue metadata")
	}
	seen := map[string]bool{}
	for i, p := range c.Products {
		if p.ID != i || len(p.Offers) == 0 || p.Price != p.Offers[0].Cost {
			return c, fmt.Errorf("invalid product at index %d", i)
		}
		previous := 0
		for _, o := range p.Offers {
			if o.ID == "" || seen[o.ID] || o.Cost <= 0 || o.Cost < previous || len(o.Sizes) == 0 || o.ObservedAt.IsZero() {
				return c, fmt.Errorf("invalid offer %q", o.ID)
			}
			seen[o.ID] = true
			previous = o.Cost
		}
	}
	return c, nil
}

type catalogueReader func(context.Context) (Catalogue, error)

func routes(read catalogueReader, web string) http.Handler {
	mux := http.NewServeMux()
	mux.HandleFunc("GET /api/v1/catalogue", func(w http.ResponseWriter, r *http.Request) {
		ctx, cancel := context.WithTimeout(r.Context(), 5*time.Second)
		defer cancel()
		c, err := read(ctx)
		if err != nil {
			log.Printf("catalogue query failed: %v", err)
			http.Error(w, "Catalogue temporarily unavailable", http.StatusServiceUnavailable)
			return
		}
		w.Header().Set("Content-Type", "application/json")
		w.Header().Set("Cache-Control", "no-store")
		if err := json.NewEncoder(w).Encode(c); err != nil {
			log.Print(err)
		}
	})
	mux.Handle("GET /api/", http.NotFoundHandler())
	if web != "" {
		mux.Handle("GET /", http.FileServer(http.Dir(web)))
	}
	return mux
}
func main() {
	web := flag.String("web", "", "optional Vite build directory")
	initDB := flag.Bool("init-db", false, "create tables and seed sample data, then exit")
	feed := flag.String("import-csv", "", "retailer observation CSV")
	mapping := flag.String("mapping", "", "reviewed SKU mapping CSV")
	retailer := flag.String("retailer", "", "exact retailer name")
	commit := flag.Bool("commit", false, "persist the validated import")
	flag.Parse()
	importing := *feed != "" || *mapping != "" || *retailer != "" || *commit
	if importing && (*feed == "" || *mapping == "" || *retailer == "" || *initDB || *web != "" || os.Getenv("PICKSY_DATABASE_URL") == "") {
		log.Fatal("set PICKSY_DATABASE_URL and use -import-csv, -mapping and -retailer together without -init-db or -web")
	}
	if *web != "" {
		if _, err := os.Stat(filepath.Join(*web, "index.html")); err != nil {
			log.Fatal(err)
		}
	}
	var read catalogueReader
	if url := os.Getenv("PICKSY_DATABASE_URL"); url != "" {
		db, err := sql.Open("postgres", url)
		if err != nil {
			log.Fatal(err)
		}
		defer db.Close()
		db.SetMaxOpenConns(8)
		if importing {
			if err := importCSV(db, *retailer, *mapping, *feed, *commit); err != nil {
				log.Fatal(err)
			}
			return
		}
		if *initDB {
			c, err := loadCatalogue()
			if err != nil {
				log.Fatal(err)
			}
			if err = initialize(db, c); err != nil {
				log.Fatal(err)
			}
			log.Print("Sample catalogue initialized")
			return
		}
		read = func(ctx context.Context) (Catalogue, error) { return monitoredCatalogue(ctx, db) }
	} else {
		if *initDB {
			log.Fatal("set PICKSY_DATABASE_URL before initializing")
		}
		c, err := loadCatalogue()
		if err != nil {
			log.Fatal(err)
		}
		read = func(context.Context) (Catalogue, error) { return c, nil }
	}
	server := http.Server{Addr: "127.0.0.1:8080", Handler: routes(read, *web), ReadHeaderTimeout: 5 * time.Second}
	log.Print("Picksy at http://127.0.0.1:8080/api/v1/catalogue")
	log.Fatal(server.ListenAndServe())
}
