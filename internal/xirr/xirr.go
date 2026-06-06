package xirr

import (
	"math"
	"sort"
	"time"

	"github.com/samber/lo"
	"github.com/shopspring/decimal"
	log "github.com/sirupsen/logrus"
)

func daysBetween(start, end time.Time) float64 {
	const millisecondsPerDay = 1000 * 60 * 60 * 24
	millisBetween := end.Sub(start).Milliseconds()
	return float64(millisBetween) / millisecondsPerDay
}

type Transaction struct {
	Years  float64
	Amount float64
}

type Cashflow struct {
	Date   time.Time
	Amount float64
}

func newtonXIRR(transactions []Transaction, initialGuess float64) (float64, bool) {
	x := initialGuess
	const MAX_TRIES = 100
	const EPSILON = 1.0e-6

	for tries := 0; tries < MAX_TRIES; tries++ {
		fxs := 0.0
		dfxs := 0.0
		for _, tx := range transactions {
			fx := tx.Amount / (math.Pow(1.0+x, tx.Years))
			dfx := (-tx.Years * tx.Amount) / (math.Pow(1.0+x, tx.Years+1))
			fxs += fx
			dfxs += dfx
		}

		xNew := x - fxs/dfxs
		if math.IsNaN(xNew) || math.IsInf(xNew, 0) {
			return 0, false
		}
		epsilon := math.Abs(xNew - x)
		if epsilon <= EPSILON {
			return x, true
		}
		x = xNew
	}
	return 0, false
}

// npv is the net present value of the cashflows at rate r. XIRR is the r where
// npv(r) == 0.
func npv(transactions []Transaction, r float64) float64 {
	sum := 0.0
	for _, tx := range transactions {
		sum += tx.Amount / math.Pow(1.0+r, tx.Years)
	}
	return sum
}

// bisectionXIRR finds the rate where npv crosses zero within [-0.9999, 100]
// (i.e. -99.99% to +10000% annualized). Unlike a Newton guess-sweep it is
// guaranteed to converge when a root is bracketed and is far cheaper, so
// holdings with very high or negative returns no longer silently report 0%.
func bisectionXIRR(transactions []Transaction) (float64, bool) {
	low, high := -0.9999, 100.0
	fLow := npv(transactions, low)
	fHigh := npv(transactions, high)
	if math.IsNaN(fLow) || math.IsNaN(fHigh) || math.IsInf(fLow, 0) || math.IsInf(fHigh, 0) || fLow*fHigh > 0 {
		return 0, false // no sign change in the bracket -> no (single) root here
	}

	for i := 0; i < 200; i++ {
		mid := (low + high) / 2
		fMid := npv(transactions, mid)
		if math.Abs(fMid) < 1.0e-7 || (high-low)/2 < 1.0e-9 {
			return mid, true
		}
		if fLow*fMid < 0 {
			high = mid
		} else {
			low, fLow = mid, fMid
		}
	}
	return (low + high) / 2, true
}

func calculateXIRR(transactions []Transaction, initialGuess float64) float64 {
	if x, ok := newtonXIRR(transactions, initialGuess); ok {
		return x
	}

	if x, ok := bisectionXIRR(transactions); ok {
		return x
	}

	log.Warn("XIRR didn't converge")
	return 0
}

func XIRR(cashflows []Cashflow) decimal.Decimal {
	if len(cashflows) == 0 {
		return decimal.Zero
	}

	sort.Slice(cashflows, func(i, j int) bool { return cashflows[i].Date.Before(cashflows[j].Date) })
	transactions := lo.Map(cashflows, func(cf Cashflow, _ int) Transaction {
		return Transaction{
			// 365 (not 365.25) to match Excel/Google Sheets XIRR, the de-facto
			// reference users compare against.
			Years:  daysBetween(cashflows[0].Date, cf.Date) / 365,
			Amount: cf.Amount,
		}
	})
	return decimal.NewFromFloat(calculateXIRR(transactions, 0.1) * 100).Round(2)
}
