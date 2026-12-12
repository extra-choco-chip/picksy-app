package main

import (
	"testing"
	"time"
)

func TestTimeline(t *testing.T) {
	at := time.Date(2026, 12, 12, 6, 0, 0, 0, time.UTC)
	rows := []observation{
		{0, "A", at, 899, []string{"M"}},
		{0, "B", at, 1049, []string{"XS", "M"}},
		{0, "A", at.Add(time.Hour), 799, nil},
		{0, "B", at.Add(2 * time.Hour), 799, nil},
		{0, "A", at.Add(3 * time.Hour), 749, []string{"XS"}},
		{1, "C", at, 999, []string{"S"}},
	}
	got := timeline(rows, at.Add(4*time.Hour)).Series
	p := got[0]
	if len(p) != 4 || p[0].Prices["any"] != 899 || p[0].Prices["XS"] != 1049 || p[1].Prices["M"] != 1049 || len(p[2].Prices) != 0 || p[3].Prices["XS"] != 749 || got[1][0].Prices["XS"] != 0 {
		t.Fatalf("incorrect price history: %+v", got)
	}
}
