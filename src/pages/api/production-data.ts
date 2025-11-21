
import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";

type ProductionDataRequest = {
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

/**
 * Simple SHA-256 hash function matching the client-side implementation
 */
async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

export default async function handler(
  req: NextApiRequest,
  res: NextApiResponse<ApiResponse>
) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-API-Key, X-API-Password");

  if (req.method === "OPTIONS") {
    res.status(200).end();
    return;
  }

  if (req.method !== "POST") {
    res.status(405).json({
      success: false,
      error: "Method not allowed. Use POST.",
    });
    return;
  }

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Supabase configuration missing");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Get API credentials from headers
    const apiKey = req.headers["x-api-key"] as string;
    const apiPassword = req.headers["x-api-password"] as string;

    if (!apiKey || !apiPassword) {
      res.status(401).json({
        success: false,
        error: "API Key and Password required in X-API-Key and X-API-Password headers",
      });
      return;
    }

    // Validate API key exists and get plant association
    const { data: keyData, error: keyError } = await supabase
      .from("api_keys")
      .select("id, plant_id, api_password, is_active, expires_at, usage_count")
      .eq("api_key", apiKey)
      .single();

    if (keyError || !keyData) {
      console.log("[Production API] Invalid API key attempt");
      res.status(401).json({
        success: false,
        error: "Invalid API credentials",
      });
      return;
    }

    // Check if key is active
    if (!keyData.is_active) {
      res.status(401).json({
        success: false,
        error: "API key has been revoked",
      });
      return;
    }

    // Check if key is expired
    if (keyData.expires_at && new Date(keyData.expires_at) < new Date()) {
      res.status(401).json({
        success: false,
        error: "API key has expired",
      });
      return;
    }

    // Verify password
    const hashedPassword = await hashPassword(apiPassword);
    if (keyData.api_password !== hashedPassword) {
      console.log("[Production API] Invalid password attempt for key:", apiKey.substring(0, 10));
      res.status(401).json({
        success: false,
        error: "Invalid API credentials",
      });
      return;
    }

    // Check if plant_id exists
    if (!keyData.plant_id) {
      res.status(400).json({
        success: false,
        error: "API key is not associated with a plant",
      });
      return;
    }

    // Parse request data
    const data: ProductionDataRequest = req.body;

    // Validate required fields
    if (!data.power_output_mw && data.power_output_mw !== 0) {
      res.status(400).json({
        success: false,
        error: "power_output_mw is required",
      });
      return;
    }

    // Prepare production log data
    const logData = {
      plant_id: keyData.plant_id,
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

    // Increment API key usage count
    await supabase
      .from("api_keys")
      .update({ usage_count: (keyData.usage_count || 0) + 1 })
      .eq("id", keyData.id);

    console.log("[Production API] Successfully saved:", {
      plant_id: keyData.plant_id,
      power_output: logData.power_output_mw,
      timestamp: logData.timestamp,
    });

    res.status(200).json({
      success: true,
      message: "Production data saved successfully",
      data: {
        log_id: insertedLog.id,
        plant_id: keyData.plant_id,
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
