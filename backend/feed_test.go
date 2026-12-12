package main

import (
	"slices"
	"strings"
	"testing"
	"time"
)

func TestParseUpdates(t *testing.T) {
	now := time.Date(2026, 12, 12, 8, 0, 0, 0, time.UTC)
	parse := func(mapping, feed string) ([]update, error) {
		return parseUpdates(strings.NewReader("retailer,sku,listing_id\n"+mapping), strings.NewReader("sku,observed_at,price_inr,sizes\n"+feed), "Demo", now)
	}
	mapping := "Demo,a,x\nDemo,b,y\n"
	good := "a,2026-12-12T12:00:00+05:30,849,M|XS\nb,2026-12-12T06:30:00Z,799,\n"
	changes, err := parse(mapping, good)
	if err != nil || len(changes) != 2 || !slices.Equal(changes[0].sizes, []string{"XS", "M"}) || len(changes[1].sizes) != 0 || !changes[0].at.Equal(changes[1].at) {
		t.Fatalf("unexpected import %v %v", changes, err)
	}
	for _, bad := range []string{"", good + good, "a,missing", strings.Replace(good, "a,", "z,", 1), strings.Replace(good, "849", "0", 1), strings.Replace(good, "849", "9.99", 1), strings.Replace(good, "M|XS", "M|M", 1), strings.Replace(good, "M|XS", "XX", 1), strings.Replace(good, "2026", "2030", 1)} {
		if _, err := parse(mapping, bad); err == nil {
			t.Fatalf("accepted invalid feed %q", bad)
		}
	}
	for _, bad := range []string{mapping + "Demo,c,x", mapping + "Demo,a,z", "Other,a,x\nDemo,b,y"} {
		if _, err := parse(bad, good); err == nil {
			t.Fatal("accepted ambiguous mapping")
		}
	}
}
