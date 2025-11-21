import type { NextApiRequest, NextApiResponse } from "next";

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse
) {
  // Set CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  // Handle preflight
  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  // Only allow GET
  if (req.method !== "GET") {
    res.status(405).json({ error: "Method not allowed" });
    return;
  }

  try {
    const targetUrl = "https://www.weincloud.net/dashboard/publish/archieasyaccess/SensoriProvincia_Losetta";
    
    console.log("[Scrape API] Starting scrape...");
    
    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });

    if (!response.ok) {
      throw new Error(`Fetch failed: ${response.statusText}`);
    }

    const html = await response.text();
    console.log(`[Scrape API] Got ${html.length} chars`);
    
    // Primary pattern: look for "X l/s" or "X L/s"
    const primaryMatch = html.match(/(\d+(?:\.\d+)?)\s*(?:l\/s|L\/s)/i);
    
    if (primaryMatch) {
      const waterFlow = parseFloat(primaryMatch[1]);
      console.log(`[Scrape API] Found: ${waterFlow} l/s`);
      res.status(200).json({
        waterFlow,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    // Alternative: look for "flow" or "portata" followed by a number
    const altMatch = html.match(/(?:flow|portata|flusso).*?(\d+(?:\.\d+)?)/i);
    
    if (altMatch) {
      const waterFlow = parseFloat(altMatch[1]);
      console.log(`[Scrape API] Found (alt): ${waterFlow} l/s`);
      res.status(200).json({
        waterFlow,
        timestamp: new Date().toISOString(),
      });
      return;
    }

    console.log("[Scrape API] No match found");
    res.status(404).json({ 
      error: "Water flow not found",
      preview: html.substring(0, 200)
    });

  } catch (error) {
    console.error("[Scrape API] Error:", error);
    res.status(500).json({
      error: error instanceof Error ? error.message : "Unknown error",
    });
  }
}
