package scraper

import (
	"fmt"

	"github.com/ananthakumaran/paisa/internal/model/price"
	"github.com/ananthakumaran/paisa/internal/scraper/metal"
	"github.com/ananthakumaran/paisa/internal/scraper/mutualfund"
	"github.com/ananthakumaran/paisa/internal/scraper/nps"
	"github.com/ananthakumaran/paisa/internal/scraper/stock"
)

func GetAllProviders() []price.PriceProvider {
	return []price.PriceProvider{
		&stock.YahooPriceProvider{},
		&mutualfund.PriceProvider{},
		&stock.AlphaVantagePriceProvider{},
		&nps.PriceProvider{},
		&metal.PriceProvider{},
	}

}

func GetProviderByCode(code string) (price.PriceProvider, error) {
	switch code {
	case "in-mfapi":
		return &mutualfund.PriceProvider{}, nil
	case "com-purifiedbytes-nps":
		return &nps.PriceProvider{}, nil
	case "com-purifiedbytes-metal":
		return &metal.PriceProvider{}, nil
	case "com-yahoo":
		return &stock.YahooPriceProvider{}, nil
	case "co-alphavantage":
		return &stock.AlphaVantagePriceProvider{}, nil
	}
	return nil, fmt.Errorf("unknown price provider: %s", code)
}
