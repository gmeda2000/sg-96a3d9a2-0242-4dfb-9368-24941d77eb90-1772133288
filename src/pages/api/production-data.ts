import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";

type ProductionDataRequest = {
  api_key: string;
  plant_id?: string;
  plant_name?: string;
  power_output_mw: number;
  water_flow_m3s?: number;
  efficiency?: number;
  temperature_c?: number;
  timestamp?: string;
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
    // Initialize Supabase client with service role key for admin operations
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Supabase configuration missing");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get API key from header or body
    const apiKey = req.headers["x-api-key"] || req.body.api_key;

    if (!apiKey) {
      res.status(401).json({
        success: false,
        error: "API key required. Provide in X-API-Key header or api_key field.",
      });
      return;
    }

    // Validate API key (you can store valid keys in Supabase or environment variables)
    const validApiKey = process.env.PRODUCTION_API_KEY || "your-secret-api-key";
    
    if (apiKey !== validApiKey) {
      console.log("[Production API] Invalid API key attempt");
      res.status(401).json({
        success: false,
        error: "Invalid API key",
      });
      return;
    }

    // Parse and validate request body
    const data: ProductionDataRequest = req.body;

    // Validate required fields
    if (!data.power_output_mw && data.power_output_mw !== 0) {
      res.status(400).json({
        success: false,
        error: "power_output_mw is required",
      });
      return;
    }

    // Find or validate plant
    let plantId = data.plant_id;

    if (!plantId && data.plant_name) {
      // Try to find plant by name
      const { data: plant, error: plantError } = await supabase
        .from("power_plants")
        .select("id")
        .eq("name", data.plant_name)
        .single();

      if (plantError || !plant) {
        res.status(404).json({
          success: false,
          error: `Plant not found: ${data.plant_name}`,
        });
        return;
      }

      plantId = plant.id;
    }

    if (!plantId) {
      // Get first operational plant as fallback
      const { data: plants, error: plantsError } = await supabase
        .from("power_plants")
        .select("id")
        .eq("status", "operational")
        .limit(1);

      if (plantsError || !plants || plants.length === 0) {
        res.status(404).json({
          success: false,
          error: "No operational plants found. Please specify plant_id or plant_name.",
        });
        return;
      }

      plantId = plants[0].id;
    }

    // Prepare production log data
    const logData = {
      plant_id: plantId,
      power_output_mw: parseFloat(data.power_output_mw.toString()),
      water_flow_m3s: data.water_flow_m3s ? parseFloat(data.water_flow_m3s.toString()) : null,
      efficiency: data.efficiency ? parseFloat(data.efficiency.toString()) : null,
      temperature_c: data.temperature_c ? parseFloat(data.temperature_c.toString()) : null,
      timestamp: data.timestamp || new Date().toISOString(),
    };

    // Insert production log
    const { data: insertedLog, error: insertError } = await supabase
      .from("production_logs")
      .insert(logData)
      .select()
      .single();

    if (insertError) {
      throw new Error(`Database error: ${insertError.message}`);
    }

    console.log("[Production API] Successfully saved production data:", {
      plant_id: plantId,
      power_output: logData.power_output_mw,
      timestamp: logData.timestamp,
    });

    // Return success response
    res.status(200).json({
      success: true,
      message: "Production data saved successfully",
      data: {
        log_id: insertedLog.id,
        plant_id: plantId,
        timestamp: logData.timestamp,
      },
    });

  } catch (error) {
    console.error("[Production API] Error:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Internal server error",
    });
  }
}
