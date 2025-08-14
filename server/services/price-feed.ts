// Price feed service for market data
export class PriceFeed {
  private marketData = {
    currentPrice: "0.00824",
    usdPrice: "0.0156",
    priceChange24h: "5.24",
    volume24h: 47823,
    bridgeVolume: 12456,
  };

  async getMarketData() {
    // In production, this would fetch from real APIs like CoinGecko, DEX APIs, etc.
    // For demo, we'll simulate some price movements
    
    const priceVariation = (Math.random() - 0.5) * 0.0002; // ±0.0001 variation
    const newPrice = Number(this.marketData.currentPrice) + priceVariation;
    
    const volumeVariation = Math.floor((Math.random() - 0.5) * 5000);
    const newVolume = Math.max(0, this.marketData.volume24h + volumeVariation);
    
    const bridgeVariation = Math.floor((Math.random() - 0.5) * 1000);
    const newBridgeVolume = Math.max(0, this.marketData.bridgeVolume + bridgeVariation);

    this.marketData = {
      ...this.marketData,
      currentPrice: newPrice.toFixed(5),
      usdPrice: (newPrice * 1.892).toFixed(4), // Mock USD conversion
      volume24h: newVolume,
      bridgeVolume: newBridgeVolume,
    };

    return this.marketData;
  }

  async getCurrentPrice(): Promise<number> {
    return Number(this.marketData.currentPrice);
  }

  async getVolumeStats(): Promise<{ volume24h: number; bridgeVolume: number }> {
    return {
      volume24h: this.marketData.volume24h,
      bridgeVolume: this.marketData.bridgeVolume,
    };
  }
}

export const priceFeed = new PriceFeed();
