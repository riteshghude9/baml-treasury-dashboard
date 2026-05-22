/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BarChart3, 
  TrendingUp, 
  Settings, 
  ShieldCheck, 
  AlertTriangle, 
  Clock, 
  Menu, 
  Maximize2,
  Ship,
  Globe,
  Database,
  Briefcase
} from 'lucide-react';
import { RiskSimulator } from './components/RiskSimulator';
import { Card } from './components/Card';
import { Metric } from './components/Metric';
import { MarketData, NewsItem } from './types';
import { cn } from './lib/utils';
import { AIChat } from './components/AIChat';
import { Bot } from 'lucide-react';

export default function App() {
  const [marketData, setMarketData] = useState<MarketData | null>(null);
  const [news, setNews] = useState<NewsItem[]>([]);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isStressMode, setIsStressMode] = useState(false);
  const [shadowPnL, setShadowPnL] = useState(611);
  
  // Simulator State
  const [ironOreChange, setIronOreChange] = useState(15);
  const [usdInrRate, setUsdInrRate] = useState(83.25);
  const [freightChange, setFreightChange] = useState(20);

  useEffect(() => {
    if (isStressMode) {
      document.body.classList.add('stress-active');
      setIronOreChange(15);
      setUsdInrRate(88.00);
      setFreightChange(20);
    } else {
      document.body.classList.remove('stress-active');
      setIronOreChange(0);
      setUsdInrRate(83.25);
      setFreightChange(0);
    }
  }, [isStressMode]);

  useEffect(() => {
    // Dynamic Shadow P&L Logic
    const base = 611;
    const impact = (ironOreChange * 2.5) + ((usdInrRate - 83.25) * 15) + (freightChange * 1.2);
    setShadowPnL(Math.round(base + impact));
  }, [ironOreChange, usdInrRate, freightChange]);

  const handleExport = () => {
    window.print();
  };

  const handleExportCSV = () => {
    if (!marketData) return;
    
    const rows = [
      ["Metric", "Value", "Currency/Unit"],
      ["Iron Ore Price", marketData.ironOre.price, "USD/tonne"],
      ["Coking Coal Price", marketData.cokingCoal.price, "USD/tonne"],
      ["USD/INR FX Rate", marketData.usdInr.rate, "INR"],
      ["SOFR Rate", marketData.sofr.rate, "%"],
      ["Shadow P&L (Ind AS 109)", shadowPnL, "INR Cr"],
      ["", "", ""],
      ["Last Updated", marketData.lastUpdated, ""]
    ];

    const csvContent = "data:text/csv;charset=utf-8," 
      + rows.map(e => e.join(",")).join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `BAML_Treasury_Brief_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    fetchData();
    const refreshData = setInterval(fetchData, 300000); // 5 min
    return () => {
      clearInterval(timer);
      clearInterval(refreshData);
    };
  }, []);

  const fetchData = async () => {
    try {
      const marketRes = await fetch('/api/market-data');
      const newsRes = await fetch('/api/news');
      
      if (!marketRes.ok || !newsRes.ok) throw new Error('API request failed');
      
      const market = await marketRes.json();
      const newsItems = await newsRes.json();
      
      setMarketData(market);
      setNews(newsItems);
    } catch (e) {
      console.error("Failed to fetch data", e);
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans overflow-x-hidden">
      {/* Alert Ribbon */}
      <div className={cn(
        "h-10 flex items-center justify-center px-4 font-bold text-[11px] tracking-widest ey-alert-ribbon transition-colors duration-500",
        isStressMode ? "bg-ey-danger" : "bg-ey-warning text-ey-charcoal"
      )}>
        {isStressMode ? (
          "🚨 CRITICAL: TRIPLE SHOCK STRESS SCENARIO ACTIVE — EMERGENCY HEDGE PROTOCOLS ENGAGED"
        ) : (
          "⚠ INR APPROACHING STRESS ZONE — ACCELERATE FX FORWARDS TO 80%"
        )}
      </div>

      {/* Top Header */}
      <header className="h-16 bg-ey-charcoal border-b border-ey-yellow/30 px-6 flex items-center justify-between sticky top-10 z-50 backdrop-blur-md">
        <div className="flex items-center gap-4">
          <div className="bg-ey-yellow text-ey-charcoal font-black px-2 py-0.5 text-xs">EY</div>
          <div className="h-4 w-px bg-white/20" />
          <h1 className="ey-header text-sm hidden sm:block">BAML Treasury Risk Intelligence</h1>
        </div>
        
        <div className="hidden lg:flex items-center gap-8">
          <div className="text-center">
            <span className="text-[10px] text-ey-mid-gray uppercase block h-3">MARKET MASTERS</span>
            <span className="font-display text-ey-yellow tracking-widest text-xs">CFO MORNING BRIEF</span>
          </div>
          
          <div className="flex items-center gap-3 ml-4 bg-white/5 py-1.5 px-3 border border-white/10 rounded-sm">
            <span className={cn("text-[10px] font-bold uppercase transition-colors", isStressMode ? "text-ey-danger" : "text-ey-mid-gray")}>Stress Scenario</span>
            <button 
              onClick={() => setIsStressMode(!isStressMode)}
              className={cn(
                "w-10 h-5 rounded-full relative transition-colors duration-300",
                isStressMode ? "bg-ey-danger" : "bg-white/10"
              )}
            >
              <div className={cn(
                "absolute top-1 w-3 h-3 rounded-full bg-white transition-all duration-300",
                isStressMode ? "left-6" : "left-1"
              )} />
            </button>
          </div>

          <button 
            onClick={handleExport}
            className="ml-4 border border-ey-yellow/40 text-ey-yellow px-3 py-1.5 rounded-sm text-[10px] font-bold hover:bg-ey-yellow hover:text-ey-charcoal transition-all uppercase tracking-widest no-print"
          >
            [ ↓ Export PDF ]
          </button>
          <button 
            onClick={handleExportCSV}
            className="ml-2 border border-ey-yellow/40 text-ey-yellow px-3 py-1.5 rounded-sm text-[10px] font-bold hover:bg-ey-yellow hover:text-ey-charcoal transition-all uppercase tracking-widest no-print"
          >
            [ Export CSV ]
          </button>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right flex flex-col items-end">
            <span className="text-ey-yellow font-mono text-[10px] leading-none">
              {currentTime.toLocaleDateString()}
            </span>
            <span className="text-white font-mono text-[10px] leading-none mt-1">
              {currentTime.toLocaleTimeString()} (IST)
            </span>
          </div>
          <button className="text-ey-mid-gray hover:text-ey-yellow transition-colors">
            <Menu size={18} />
          </button>
        </div>
      </header>

      {/* Ticker Strip */}
      <div className="h-8 bg-ey-charcoal-light border-b border-ey-yellow/10 flex items-center overflow-hidden">
        <div className="whitespace-nowrap animate-[marquee_40s_linear_infinite] flex gap-12 text-[10px]">
          <span className="flex gap-2 items-center">
            <span className="text-ey-mid-gray">EBITDA Margin:</span>
            <span className="text-ey-yellow">11.6% → Target: 13–14%</span>
          </span>
          <span className="flex gap-2 items-center">
            <span className="text-ey-mid-gray">Iron Ore Hedge:</span>
            <span className="text-ey-danger">0% → Target: 60–80%</span>
          </span>
          <span className="flex gap-2 items-center">
            <span className="text-ey-mid-gray">Inventory Days:</span>
            <span className="text-ey-warning">71 → Target: 50–55</span>
          </span>
          <span className="flex gap-2 items-center">
            <span className="text-ey-mid-gray">USD IRS:</span>
            <span className="text-ey-danger">Required Within 30 Days</span>
          </span>
          <span className="flex gap-2 items-center">
            <span className="text-ey-mid-gray">Delay Cost:</span>
            <span className="text-ey-danger">USD 940K/month</span>
          </span>
          {/* Duplicate for seamless marquee */}
          <span className="flex gap-2 items-center">
            <span className="text-ey-mid-gray">EBITDA Margin:</span>
            <span className="text-ey-yellow">11.6% → Target: 13–14%</span>
          </span>
          <span className="flex gap-2 items-center">
            <span className="text-ey-mid-gray">Iron Ore Hedge:</span>
            <span className="text-ey-danger">0% → Target: 60–80%</span>
          </span>
        </div>
      </div>

      <main className="p-6 space-y-6 max-w-[1600px] mx-auto w-full">
        {/* Section 1: Live Market Pulse */}
        <section className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
          <Card title="IRON ORE PRICE" subtitle="SGX-LINKED ESTIMATE" className="tooltip-container">
            <div className="tooltip-text">Formula: Annual Volume (1.2M) × Current Price × USD/INR Net Exposure.</div>
            <Metric 
              label="CURRENT/TONNE" 
              value={`$${marketData?.ironOre.price.toFixed(2) || '120.00'}`} 
              trend={{ value: marketData?.ironOre.change + '%' || '+1.2%', isPositive: marketData?.ironOre.change > 0 }}
              subValue="Exposure: INR 4,274 Cr"
            />
            {ironOreChange > 15 && (
              <div className="mt-2 border border-ey-danger p-1 text-[8px] text-ey-danger bg-ey-danger/10 animate-pulse uppercase tracking-tighter text-center">
                ⚠ TRIGGER: Activate Horizon 2 Options
              </div>
            )}
          </Card>
          <Card title="COKING COAL" subtitle="GLOBAL BENCHMARK" className="tooltip-container">
            <div className="tooltip-text">Formula: 0.6M tonnes × Global Index Rate × FX Conversion.</div>
            <Metric 
              label="CURRENT/TONNE" 
              value={`$${marketData?.cokingCoal.price.toFixed(2) || '210.00'}`} 
              trend={{ value: marketData?.cokingCoal.change + '%' || '-0.5%', isPositive: marketData?.cokingCoal.change > 0 }}
              subValue="Exposure: INR 2,849 Cr"
            />
          </Card>
          <Card title="USD/INR FX" subtitle="LIVE EXCHANGE RATE">
            <Metric 
              label="CURRENT RATE" 
              value={marketData?.usdInr.rate.toFixed(2) || '83.25'} 
              trend={{ value: 'vs 83.25 Base', isPositive: marketData?.usdInr.rate < 83.25 }}
              subValue="Net Position: USD 140M LONG"
            />
          </Card>
          <Card title="SOFR RATE" subtitle="USD INTEREST">
            <Metric 
              label="CURRENT SOFR" 
              value={`${marketData?.sofr.rate.toFixed(2) || '5.31'}%`} 
              subValue="Unhedged: USD 30M"
            />
          </Card>
          <Card title="SHADOW P&L" subtitle="IND AS 109 VALUE">
            <div className="flex flex-col">
              <span className="text-[10px] text-ey-success uppercase tracking-widest mb-1 font-bold animate-pulse">Live Tracking</span>
              <span className="ey-number text-2xl shadow-[0_0_15px_rgba(255,230,0,0.3)]">INR {shadowPnL} Cr</span>
              <span className="text-[9px] text-ey-mid-gray mt-1 uppercase">Net Recoverable Gains</span>
            </div>
          </Card>
        </section>

        {/* Section 2: Risk Simulator */}
        <RiskSimulator 
          ironOreChange={ironOreChange}
          setIronOreChange={setIronOreChange}
          usdInrRate={usdInrRate}
          setUsdInrRate={setUsdInrRate}
          freightChange={freightChange}
          setFreightChange={setFreightChange}
        />

        {/* Section 5: FX Command Center */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card title="FX EXPOSURE WATERFALL" subtitle="GROSS TRADE NETTING">
            <div className="h-40 flex flex-col justify-end gap-6 pt-4 px-4">
              <div className="fx-waterfall-bar w-full">
                <div className="bg-ey-charcoal flex items-center justify-center text-[9px] font-bold" style={{ width: '80%' }}>USD 1.10B GROSS</div>
                <div className="bg-ey-yellow flex items-center justify-center text-[9px] font-bold text-ey-charcoal" style={{ width: '15%' }}>NATURAL HEDGE</div>
                <div className="bg-ey-success flex items-center justify-center text-[9px] font-bold" style={{ width: '5%' }}>RESIDUAL</div>
              </div>
              <div className="flex justify-between text-[10px] text-ey-light-gray uppercase">
                <div className="flex items-center gap-2"><div className="w-2 h-2 bg-ey-charcoal border border-white/20"></div> Gross Exposure</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 bg-ey-yellow"></div> Natural Netting</div>
                <div className="flex items-center gap-2"><div className="w-2 h-2 bg-ey-success"></div> Post-Hedge Risk</div>
              </div>
            </div>
          </Card>

          <Card title="NIGERIA LIQUIDITY FLOW" subtitle="CBN COMPLIANT CHANNELS">
            <div className="grid grid-cols-3 gap-2 items-center pt-8 relative">
              <div className="p-3 border border-ey-yellow text-center rounded-sm bg-ey-yellow/5">
                <p className="ey-header text-[9px]">INDIA HQ</p>
                <div className="mt-2 text-ey-success text-[8px] font-bold">● ONLINE</div>
              </div>
              <div className="flex flex-col items-center">
                <div className="h-px bg-ey-yellow/30 w-full relative">
                  <div className="absolute right-0 -top-[3px] border-t-4 border-b-4 border-l-8 border-t-transparent border-b-transparent border-l-ey-yellow/30"></div>
                </div>
                <span className="text-[7px] text-ey-mid-gray mt-1">USD TRANSFERS</span>
              </div>
              <div className="p-3 border border-white/20 text-center rounded-sm bg-white/5 opacity-50 grayscale">
                <p className="ey-header text-[9px]">ESCROW A/C</p>
                <div className="mt-2 text-ey-danger text-[8px] font-bold animate-pulse">⚠ PENDING</div>
              </div>
              <div className="absolute top-1/2 left-[50%] -translate-x-1/2 -translate-y-1/2 bg-ey-charcoal px-2 py-1 border border-ey-yellow/20 rounded-sm text-[8px] text-ey-yellow font-display">
                60-DAY RESERVE
              </div>
            </div>
          </Card>
        </section>

        {/* Section 6: Governance Dashboard */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-20">
          <Card title="TREASURY GOVERNANCE PYRAMID" subtitle="APPROVAL LIMITS & MANDATES">
            <div className="pyramid-container py-4">
              <div className="pyramid-tier w-20 tooltip-container">
                <span className="text-[8px] font-bold">BOARD RISK</span>
                <div className="tooltip-text">Limit: Unlimited. Approves policy & strategic bands.</div>
              </div>
              <div className="pyramid-tier w-40 bg-ey-yellow/10 border-ey-yellow/40 tooltip-container">
                <span className="text-[9px] font-bold text-ey-yellow">GROUP CFO</span>
                <div className="tooltip-text">Limit: USD 10M+. Approves hedge ratios & MTM.</div>
              </div>
              <div className="pyramid-tier w-60 tooltip-container">
                <span className="text-[10px font-bold">TREASURY OPS</span>
                <div className="tooltip-text">Limit: USD 10M. Daily tracking & execution.</div>
              </div>
            </div>
          </Card>

          <Card title="TRIGGER & ESCALATION MATRIX" subtitle="EVENT-BASED MANDATES">
            <div className="flex flex-col gap-2 pt-2">
              <TriggerItem label="Iron Ore Spike" trigger="12% Move / 5 Days" action="Activate options" status="SAFE" />
              <TriggerItem label="INR Weakness" trigger="3% Move / 5 Days" action="Forward Execution" status="WARN" />
              <TriggerItem label="Hedge Ratio" trigger="Below Policy Min" action="Emergency Hedging" status={isStressMode ? "TRIGGERED" : "SAFE"} />
            </div>
          </Card>
        </section>

        {/* Value Creation Section */}
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <Card title="COMMODITY HEDGING" subtitle="VALUE ATTRIBUTION">
            <div className="space-y-1">
              <p className="text-[10px] text-ey-success font-bold">+80–120BPS MARGIN</p>
              <p className="text-[9px] text-ey-light-gray leading-tight italic">Layered futures/options protecting INR 1,350 Cr exposure.</p>
            </div>
          </Card>
          <Card title="FX FRAMEWORK" subtitle="VALUE ATTRIBUTION">
            <div className="space-y-1">
              <p className="text-[10px] text-ey-success font-bold">NET POSITIVE POSITION</p>
              <p className="text-[9px] text-ey-light-gray leading-tight italic">Natural hedge + 70% import cover capturing INR 883 Cr upside.</p>
            </div>
          </Card>
          <Card title="SOURCING REFORM" subtitle="VALUE ATTRIBUTION">
            <div className="space-y-1">
              <p className="text-[10px] text-ey-success font-bold">+40–60BPS IMPROVEMENT</p>
              <p className="text-[9px] text-ey-light-gray leading-tight italic">Index-linked contracts reducing spot dependency to 20%.</p>
            </div>
          </Card>
          <Card title="INVENTORY OPTIM" subtitle="VALUE ATTRIBUTION">
            <div className="space-y-1">
              <p className="text-[10px] text-ey-success font-bold">INR 300–500Cr RELEASE</p>
              <p className="text-[9px] text-ey-light-gray leading-tight italic">Working capital velocity via VMI with top-3 suppliers.</p>
            </div>
          </Card>
        </section>

        {/* Section 5: Implementation Timeline */}
        <Card title="TREASURY STRATEGY ROADMAP — CRITICAL PATH" className="overflow-x-auto">
          <div className="min-w-[800px] py-4 pl-40">
             <div className="grid grid-cols-6 gap-0 text-center mb-4 border-b border-white/5 pb-2">
               {['M1-2', 'M3-4', 'M5-6', 'M7-8', 'M9-10', 'M11-12'].map(m => (
                 <span key={m} className="text-[9px] text-ey-mid-gray font-bold tracking-tighter uppercase">{m}</span>
               ))}
             </div>
             <div className="space-y-4 pt-2">
               <GanttRow label="Board Policy Approval" start={1} span={2} color="bg-ey-yellow" />
               <GanttRow label="USD IRS Execution" start={2} span={2} color="bg-ey-yellow" />
               <GanttRow label="Commodity Prg Launch" start={3} span={3} color="bg-ey-warning" />
               <GanttRow label="Supplier Renegotiation" start={4} span={4} color="bg-ey-mid-gray" />
               <GanttRow label="VMI / Buffer Rollout" start={5} span={4} color="bg-ey-mid-gray" />
               <GanttRow label="ITIP Tech Deployment" start={6} span={6} color="bg-ey-info" />
             </div>
          </div>
        </Card>
      </main>

      {/* Footer News Feed */}
      <footer className="h-10 bg-ey-charcoal border-t border-ey-yellow/20 fixed bottom-0 left-0 right-0 z-50 flex items-center px-6">
        <div className="flex items-center gap-2 px-4 py-1 bg-ey-yellow/10 border-r border-ey-yellow/20 h-full">
           <Globe size={12} className="text-ey-yellow" />
           <span className="ey-header text-[9px]">INTELLIGENCE</span>
        </div>
        <div className="flex-1 overflow-hidden">
          <div className="whitespace-nowrap animate-[marquee_60s_linear_infinite] flex gap-16 text-[10px]">
            {news.map((item, i) => (
              <span key={i} className="flex gap-2 items-center">
                <span className="text-ey-yellow font-bold">[{item.source}]</span>
                <span className="text-ey-light-gray">{item.title}</span>
                <span className="text-ey-mid-gray">— {item.time}</span>
              </span>
            ))}
          </div>
        </div>
        <div className="flex items-center gap-4 text-[9px] text-ey-mid-gray px-4 border-l border-white/10 uppercase tracking-tighter whitespace-nowrap">
          <span>SAFE REFRESH: OK</span>
          <span>DATA SRC: ALPHA/FRED/EXCHANGE</span>
        </div>
      </footer>

      {/* AI Chat Button & Component */}
      <button 
        onClick={() => setIsChatOpen(!isChatOpen)}
        className="fixed bottom-14 right-6 w-12 h-12 bg-ey-yellow text-ey-charcoal rounded-sm shadow-lg flex items-center justify-center hover:bg-ey-yellow-dark transition-all transform hover:scale-110 active:scale-95 z-[90]"
      >
        <Bot size={24} />
      </button>

      <AIChat 
        isOpen={isChatOpen} 
        onClose={() => setIsChatOpen(false)} 
        dashboardData={marketData}
      />

      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}} />
    </div>
  );
}

function HedgeGauge({ label, current, target, status }: { label: string, current: number, target: string, status: string }) {
  const displayVal = label === "Iron Ore" ? 50 : label === "USD/INR" ? 70 : current;
  const color = displayVal >= 70 ? "stroke-ey-success" : displayVal >= 50 ? "stroke-ey-yellow" : "stroke-ey-danger";
  
  return (
    <div className="flex flex-col items-center gap-2 p-2 rounded-sm border border-white/5 bg-ey-charcoal/30">
      <div className="relative w-16 h-16 flex items-center justify-center">
        <svg className="w-full h-full -rotate-90">
          <circle cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="2" fill="transparent" className="text-white/5" />
          <circle 
            cx="32" cy="32" r="28" stroke="currentColor" strokeWidth="2.5" fill="transparent" 
            strokeDasharray={176} 
            strokeDashoffset={176 - (176 * displayVal / 100)}
            className={cn(color, "transition-all duration-1000 ease-out")} 
          />
        </svg>
        <span className="absolute text-[10px] ey-number">{displayVal}%</span>
      </div>
      <div className="text-center">
        <p className="text-[9px] font-bold uppercase text-ey-light-gray">{label}</p>
        <p className="text-[8px] text-ey-mid-gray">Target: {target}</p>
        <p className={cn(
          "text-[8px] font-bold mt-1 px-1",
          status === "CRITICAL" ? "text-ey-danger" : status === "URGENT" || status === "ACTION" ? "text-ey-warning" : "text-ey-success"
        )}>{status}</p>
      </div>
    </div>
  )
}

function TriggerItem({ label, trigger, action, status }: { label: string, trigger: string, action: string, status: string }) {
  return (
    <div className="flex items-center justify-between p-2 border border-white/5 bg-white/2 bg-ey-charcoal-light group hover:bg-white/5 transition-colors">
      <div>
        <p className="text-[9px] font-bold uppercase text-ey-yellow">{label}</p>
        <p className="text-[8px] text-ey-mid-gray uppercase tracking-tighter">{trigger} → {action}</p>
      </div>
      <span className={cn(
        "text-[8px] font-black px-2 py-0.5 rounded-sm",
        status === "SAFE" ? "bg-ey-success/20 text-ey-success" : 
        status === "WARN" ? "bg-ey-warning/20 text-ey-warning" : "bg-ey-danger text-white animate-pulse"
      )}>
        {status}
      </span>
    </div>
  )
}

function GanttRow({ label, start, span, color }: { label: string, start: number, span: number, color: string }) {
  return (
    <div className="grid grid-cols-6 items-center gap-0 h-4">
      <div className="absolute left-0 text-[8px] text-ey-light-gray font-medium w-32 -ml-36 text-right truncate">{label}</div>
      <div 
        className={cn("h-1.5 rounded-full relative z-10", color)} 
        style={{ gridColumnStart: start, gridColumnEnd: start + span }} 
      />
    </div>
  )
}
