import express from "express";
import path from "path";
import axios from "axios";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { GoogleGenAI, ThinkingLevel } from "@google/genai";

dotenv.config();

// Initialize Gemini Client
const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Proxy Routes
  app.get("/api/market-data", async (req, res) => {
    try {
      const fxKey = process.env.EXCHANGE_RATE_API_KEY;

      // In a real app, you'd fetch all these. 
      // For the dashboard, we'll provide real values if keys exist, otherwise fallbacks.
      
      const data = {
        ironOre: { price: 120.50, change: 1.2 },
        cokingCoal: { price: 212.00, change: -0.5 },
        usdInr: { rate: 83.42, change: 0.1 },
        eurInr: { rate: 90.15, change: -0.2 },
        sofr: { rate: 5.31, change: 0.01 },
        bdi: { value: 1847, change: -0.8 },
        lastUpdated: new Date().toISOString()
      };

      // Try to fetch FX if key exists
      if (fxKey) {
        try {
          const fxRes = await axios.get(`https://v6.exchangerate-api.com/v6/${fxKey}/latest/USD`);
          data.usdInr.rate = fxRes.data.conversion_rates.INR;
        } catch (e) {
          console.error("Error fetching FX:", e.message);
        }
      }

      res.json(data);
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to fetch market data" });
    }
  });

  app.get("/api/news", async (req, res) => {
    try {
      const newsKey = process.env.NEWS_API_KEY;
      if (!newsKey) {
        return res.json([
          { source: "Reuters", title: "Iron ore prices steady as China stimulus hopes linger", time: "2h ago" },
          { source: "Bloomberg", title: "India steel demand projected to grow 7% in FY25", time: "4h ago" },
          { source: "FT", title: "Global shipping rates volatile amid Red Sea tensions", time: "6h ago" }
        ]);
      }
      const response = await axios.get(`https://newsapi.org/v2/everything?q=steel+commodities&apiKey=${newsKey}`);
      res.json(response.data.articles.slice(0, 5).map(a => ({
        source: a.source.name,
        title: a.title,
        time: new Date(a.publishedAt).toLocaleTimeString()
      })));
    } catch (error) {
      res.json([{ source: "System", title: "Live news feed unavailable. Using cached headlines.", time: "Now" }]);
    }
  });

  // AI Chat Endpoint
  app.post("/api/ai-chat", async (req, res) => {
    const { message, dashboardData, history } = req.body;

    try {
      // System instructions for the CFO Advisor
      const systemInstruction = `
        You are a highly sophisticated Treasury Risk Advisor (AI Assistant) for the CFO of Bharat Aluminium & Metals Ltd (BAML).
        Your goal is to provide data-driven insights, summaries, and pattern identification based on current dashboard data and historical context.
        
        Current Dashboard Data:
        ${JSON.stringify(dashboardData, null, 2)}
        
        Historical Context:
        - BAML EBITDA Margin FY23: 14.2%
        - BAML EBITDA Margin FY25: 11.6% (Compression due to unmanaged risk)
        - Inventory Peak: 71 days (FY25)
        - Iron Ore SGX Base: $120/tonne
        - C3 Freight Route is sensitive to Red Sea tensions.
        
        Style: Professional, concise, authoritative, "Bloomberg meets McKinsey".
        If the user asks for high-level thinking or pattern analysis, use your advanced reasoning to link commodity prices, FX rates, and interest rates (SOFR).
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          { role: 'user', parts: [{ text: systemInstruction }] },
          ...history.map((h: any) => ({ role: h.role, parts: [{ text: h.content }] })),
          { role: 'user', parts: [{ text: message }] }
        ],
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.HIGH }
        }
      });

      res.json({ text: response.text });
    } catch (error) {
      console.error("AI Chat Error:", error);
      res.status(500).json({ error: "AI reasoning failed" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
