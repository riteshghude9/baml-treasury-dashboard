import React, { useMemo } from 'react';
import { WaterfallChart } from './WaterfallChart';
import { Card } from './Card';
import { Metric } from './Metric';
import { cn } from '../lib/utils';

interface SimulatorProps {
  ironOreChange: number;
  usdInrRate: number;
  freightChange: number;
  setIronOreChange: (v: number) => void;
  setUsdInrRate: (v: number) => void;
  setFreightChange: (v: number) => void;
}

export const RiskSimulator: React.FC<SimulatorProps> = ({
  ironOreChange,
  usdInrRate,
  freightChange,
  setIronOreChange,
  setUsdInrRate,
  setFreightChange
}) => {
  const results = useMemo(() => {
    // iron_ore_impact = (iron_ore_pct_change / 100) * 4274 * (1 - hedge_ratio_iron)
    const hedge_ratio_iron = 0.65;
    const iron_ore_impact = (ironOreChange / 100) * 4274 * (1 - hedge_ratio_iron);
    
    // fx_import_impact = ((fx_rate - 83.25) / 83.25) * 480 * 83.25 / 100 (in Cr)
    const fx_import_impact = ((usdInrRate - 83.25) / 83.25) * 480 * 83.25 / 100;
    
    // fx_export_benefit = ((fx_rate - 83.25) / 83.25) * 620 * 83.25 / 100 (in Cr)
    const fx_export_benefit = ((usdInrRate - 83.25) / 83.25) * 620 * 83.25 / 100;
    
    // freight_impact = (freight_pct_change / 100) * 648 * (1 - 0.5)
    const freight_impact = (freightChange / 100) * 648 * (1 - 0.5);
    
    const total_ebitda_impact = iron_ore_impact - (fx_export_benefit - fx_import_impact) + freight_impact;
    const new_ebitda = 2146 - total_ebitda_impact;
    const new_margin = (new_ebitda / 18500) * 100;
    const savings = 690; // Fixed estimate for simplicity in simulation

    return {
      new_ebitda: Math.round(new_ebitda),
      new_margin: new_margin.toFixed(2),
      savings,
      status: new_margin > 11 ? "SAFE ZONE" : new_margin > 8.1 ? "WARNING ZONE" : "CRITICAL - BELOW SURVIVAL FLOOR"
    };
  }, [ironOreChange, usdInrRate, freightChange]);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      <Card title="EBITDA MARGIN DEFENSE WATERFALL" className="lg:col-span-2">
        <WaterfallChart />
      </Card>

      <Card title="TRIPLE SHOCK SIMULATOR">
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="flex justify-between text-[10px] text-ey-mid-gray">
              <span>IRON ORE CHANGE (%)</span>
              <span className="ey-number">{ironOreChange}%</span>
            </div>
            <input 
              type="range" min="-30" max="30" value={ironOreChange} 
              onChange={(e) => setIronOreChange(Number(e.target.value))}
              className="w-full h-1 bg-ey-charcoal appearance-none cursor-pointer accent-ey-yellow"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[10px] text-ey-mid-gray">
              <span>USD/INR RATE</span>
              <span className="ey-number">{usdInrRate}</span>
            </div>
            <input 
              type="range" min="80" max="95" step="0.25" value={usdInrRate} 
              onChange={(e) => setUsdInrRate(Number(e.target.value))}
              className="w-full h-1 bg-ey-charcoal appearance-none cursor-pointer accent-ey-yellow"
            />
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-[10px] text-ey-mid-gray">
              <span>FREIGHT CHANGE (%)</span>
              <span className="ey-number">{freightChange}%</span>
            </div>
            <input 
              type="range" min="-20" max="40" value={freightChange} 
              onChange={(e) => setFreightChange(Number(e.target.value))}
              className="w-full h-1 bg-ey-charcoal appearance-none cursor-pointer accent-ey-yellow"
            />
          </div>

          <div className="pt-4 border-t border-white/10 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <Metric label="NEW EBITDA" value={`INR ${results.new_ebitda} Cr`} />
              <Metric label="NEW MARGIN" value={`${results.new_margin}%`} />
            </div>
            <div className={cn(
              "p-2 text-center text-[10px] font-bold tracking-widest",
              results.new_margin > 11 ? "bg-ey-success/20 text-ey-success" : 
              results.new_margin > 8.1 ? "bg-ey-warning/20 text-ey-warning" : "bg-ey-danger/20 text-ey-danger animate-pulse"
            )}>
              {results.status}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};
