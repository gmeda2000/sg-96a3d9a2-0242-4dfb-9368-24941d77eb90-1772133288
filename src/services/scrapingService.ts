
import type { Database } from "@/integrations/supabase/types";

type ProductionLogInsert = Database["public"]["Tables"]["production_logs"]["Insert"];

export const scrapingService = {
  /**
   * Scrape WeinCloud dashboard and extract water flow data
   */
  async scrapeWaterFlow(): Promise<{ waterFlow: number; timestamp: string } | null> {
    try {
      const response = await fetch("/api/scrape-weincloud");
      
      if (!response.ok) {
        throw new Error(`Scraping failed: ${response.statusText}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("Error scraping water flow:", error);
      throw error;
    }
  },

  /**
   * Create production log from scraped data
   */
  async createProductionLogFromScrape(
    plantId: string,
    waterFlow: number,
    timestamp?: string
  ): Promise<ProductionLogInsert> {
    return {
      plant_id: plantId,
      power_output_mw: 0, // Will be calculated or set based on water flow
      water_flow_m3s: waterFlow / 1000, // Convert l/s to m³/s
      timestamp: timestamp || new Date().toISOString(),
      efficiency: null,
      temperature_c: null,
    };
  },

  /**
   * Calculate estimated power output from water flow
   * This is a simplified formula - adjust based on your specific turbine characteristics
   */
  calculatePowerFromFlow(
    waterFlowLs: number,
    headMeters: number = 10,
    efficiency: number = 0.85
  ): number {
    // Power (kW) = 9.81 × Q (m³/s) × H (m) × η
    const flowM3s = waterFlowLs / 1000;
    const powerKw = 9.81 * flowM3s * headMeters * efficiency;
    return powerKw / 1000; // Convert to MW
  },
};
