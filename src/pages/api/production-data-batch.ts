import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";

type ProductionDataItem = {
  plant_id?: string;
  plant_name?: string;
  power_output_mw: number;
  water_flow_m3s?: number;
  efficiency?: number;
  temperature_c?: number;
  timestamp?: string;
};

type BatchRequest = {
  api_key: string;
  data: ProductionDataItem[];
};

type ApiResponse = {
  success: boolean;
  message?: string;
  data?: any;
  error?: string;
};

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  // Set CORS headers
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-API-Key");

  // Handle preflight
  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  // Only allow POST
  if (req.method !== "POST") {
    res.status(405).json({
      success: false,
      error: "Method not allowed. Use POST.",
    });
    return;
  }

  try {
    // Initialize Supabase client
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Supabase configuration missing");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get API key
    const apiKey = req.headers["x-api-key"] || req.body.api_key;

    if (!apiKey) {
      res.status(401).json({
        success: false,
        error: "API key required",
      });
      return;
    }

    // Validate API key
    const validApiKey = process.env.PRODUCTION_API_KEY || "your-secret-api-key";
    
    if (apiKey !== validApiKey) {
      res.status(401).json({
        success: false,
        error: "Invalid API key",
      });
      return;
    }

    // Parse request
    const request: BatchRequest = req.body;

    if (!request.data || !Array.isArray(request.data) || request.data.length === 0) {
      res.status(400).json({
        success: false,
        error: "data array is required and must not be empty",
      });
      return;
    }

    // Limit batch size
    if (request.data.length > 100) {
      res.status(400).json({
        success: false,
        error: "Maximum batch size is 100 records",
      });
      return;
    }

    // Get all plants for name lookup
    const { data: plants, error: plantsError } = await supabase
      .from("power_plants")
      .select("id, name");

    if (plantsError) {
      throw new Error(`Failed to fetch plants: ${plantsError.message}`);
    }

    const plantMap = new Map(plants?.map(p => [p.name, p.id]) || []);
    const defaultPlantId = plants?.[0]?.id;

    // Process and validate each record
    const logsToInsert = [];
    const errors = [];

    for (let i = 0; i < request.data.length; i++) {
      const item = request.data[i];

      try {
        // Validate required fields
        if (!item.power_output_mw && item.power_output_mw !== 0) {
          errors.push({ index: i, error: "power_output_mw is required" });
          continue;
        }

        // Determine plant ID
        let plantId = item.plant_id;

        if (!plantId && item.plant_name) {
          plantId = plantMap.get(item.plant_name);
          if (!plantId) {
            errors.push({ index: i, error: `Plant not found: ${item.plant_name}` });
            continue;
          }
        }

        if (!plantId) {
          plantId = defaultPlantId;
        }

        if (!plantId) {
          errors.push({ index: i, error: "No plant ID available" });
          continue;
        }

        // Add to insert batch
        logsToInsert.push({
          plant_id: plantId,
          power_output_mw: parseFloat(item.power_output_mw.toString()),
          water_flow_m3s: item.water_flow_m3s ? parseFloat(item.water_flow_m3s.toString()) : null,
          efficiency: item.efficiency ? parseFloat(item.efficiency.toString()) : null,
          temperature_c: item.temperature_c ? parseFloat(item.temperature_c.toString()) : null,
          timestamp: item.timestamp || new Date().toISOString(),
        });
      } catch (error) {
        errors.push({
          index: i,
          error: error instanceof Error ? error.message : "Invalid data format",
        });
      }
    }

    // Insert all valid records
    let insertedCount = 0;
    if (logsToInsert.length > 0) {
      const { data: inserted, error: insertError } = await supabase
        .from("production_logs")
        .insert(logsToInsert)
        .select();

      if (insertError) {
        throw new Error(`Batch insert failed: ${insertError.message}`);
      }

      insertedCount = inserted?.length || 0;
    }

    console.log("[Production API Batch] Inserted:", insertedCount, "Errors:", errors.length);

    // Return response
    res.status(200).json({
      success: true,
      message: `Processed ${request.data.length} records`,
      data: {
        inserted: insertedCount,
        failed: errors.length,
        errors: errors.length > 0 ? errors : undefined,
      },
    });

  } catch (error) {
    console.error("[Production API Batch] Error:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Internal server error",
    });
  }
}
