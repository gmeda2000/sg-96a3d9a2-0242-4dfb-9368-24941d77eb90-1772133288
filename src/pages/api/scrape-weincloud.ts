import type { NextApiRequest, NextApiResponse } from "next";

type ScrapeResponse = {
  waterFlow: number;
  timestamp: string;
  rawHtml?: string;
} | {
  error: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ScrapeResponse>
) {
  // Handle CORS
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const targetUrl = "https://www.weincloud.net/dashboard/publish/archieasyaccess/SensoriProvincia_Losetta";
    
    console.log("[Scrape API] Fetching WeinCloud dashboard...");
    
    // Fetch the WeinCloud page
    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
      },
    });

    if (!response.ok) {
      console.error(`[Scrape API] Fetch failed: ${response.statusText}`);
      throw new Error(`Failed to fetch: ${response.statusText}`);
    }

    const html = await response.text();
    console.log(`[Scrape API] Received ${html.length} characters of HTML`);
    
    // Parse the HTML to extract water flow value
    // This regex looks for patterns like "l/s" or "L/s" with a number before it
    const waterFlowRegex = /(\d+(?:\.\d+)?)\s*(?:l\/s|L\/s|liters\/sec)/i;
    const match = html.match(waterFlowRegex);

    if (!match) {
      console.log("[Scrape API] Primary regex failed, trying alternative patterns...");
      // Try alternative patterns - look for any numeric value near "flow" or "portata"
      const altRegex = /(?:flow|portata|flusso).*?(\d+(?:\.\d+)?)/i;
      const altMatch = html.match(altRegex);
      
      if (!altMatch) {
        console.error("[Scrape API] No water flow value found in page");
        return res.status(404).json({ 
          error: "Water flow value not found in page",
          rawHtml: html.substring(0, 500)
        } as any);
      }
      
      const waterFlow = parseFloat(altMatch[1]);
      console.log(`[Scrape API] Found water flow via alternative pattern: ${waterFlow} l/s`);
      return res.status(200).json({
        waterFlow,
        timestamp: new Date().toISOString(),
      });
    }

    const waterFlow = parseFloat(match[1]);
    console.log(`[Scrape API] Successfully scraped water flow: ${waterFlow} l/s`);

    return res.status(200).json({
      waterFlow,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error("[Scrape API] Error:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Unknown error occurred",
    });
  }
}
