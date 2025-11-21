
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
  if (req.method !== "GET") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  try {
    const targetUrl = "https://www.weincloud.net/dashboard/publish/archieasyaccess/SensoriProvincia_Losetta";
    
    // Fetch the WeinCloud page
    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8",
        "Accept-Language": "en-US,en;q=0.5",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch: ${response.statusText}`);
    }

    const html = await response.text();
    
    // Parse the HTML to extract water flow value
    // This regex looks for patterns like "l/s" or "L/s" with a number before it
    const waterFlowRegex = /(\d+(?:\.\d+)?)\s*(?:l\/s|L\/s|liters\/sec)/i;
    const match = html.match(waterFlowRegex);

    if (!match) {
      // Try alternative patterns - look for any numeric value near "flow" or "portata"
      const altRegex = /(?:flow|portata|flusso).*?(\d+(?:\.\d+)?)/i;
      const altMatch = html.match(altRegex);
      
      if (!altMatch) {
        return res.status(404).json({ 
          error: "Water flow value not found in page",
          rawHtml: html.substring(0, 500) // Return first 500 chars for debugging
        } as any);
      }
      
      const waterFlow = parseFloat(altMatch[1]);
      return res.status(200).json({
        waterFlow,
        timestamp: new Date().toISOString(),
      });
    }

    const waterFlow = parseFloat(match[1]);

    return res.status(200).json({
      waterFlow,
      timestamp: new Date().toISOString(),
    });

  } catch (error) {
    console.error("Scraping error:", error);
    return res.status(500).json({
      error: error instanceof Error ? error.message : "Unknown error occurred",
    });
  }
}
