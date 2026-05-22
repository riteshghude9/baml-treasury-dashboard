export interface MarketData {
  ironOre: { price: number; change: number };
  cokingCoal: { price: number; change: number };
  usdInr: { rate: number; change: number };
  eurInr: { rate: number; change: number };
  sofr: { rate: number; change: number };
  bdi: { value: number; change: number };
  lastUpdated: string;
}

export interface NewsItem {
  source: string;
  title: string;
  time: string;
}

export interface EBITDAState {
  ironOreChange: number;
  usdInrRate: number;
  freightChange: number;
}
