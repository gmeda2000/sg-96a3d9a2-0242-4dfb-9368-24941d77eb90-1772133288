import type { NextApiRequest, NextApiResponse } from "next";
import { createClient } from "@supabase/supabase-js";

type ScadaReadingRequest = {
  kw_day?: number | null;
  kw_month?: number | null;
  kw_total?: number | null;
  p_attiva_kw?: number | null;
  p_reattiva_kva?: number | null;
  volt_f1?: number | null;
  volt_f2?: number | null;
  volt_f3?: number | null;
  amp_f1?: number | null;
  amp_f2?: number | null;
  amp_f3?: number | null;
  cosphi?: number | null;
  livello_m?: number | null;
  setpoint_m?: number | null;
  pres_cond_m?: number | null;
  rpm?: number | null;
  servizio_automatico?: boolean | null;
  arresto_emergenza?: boolean | null;
  arresto_lento?: boolean | null;
  raw_ocr?: Record<string, unknown>;
  agent_version?: string;
};

type ApiResponse = {
  success: boolean;
  message?: string;
  data?: unknown;
  error?: string;
};

async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
}

function parseFloat_(v: unknown): number | null {
  if (v === null || v === undefined) return null;
  const n = parseFloat(String(v));
  return isNaN(n) ? null : n;
}

function parseBool(v: unknown): boolean | null {
  if (v === null || v === undefined) return null;
  if (typeof v === "boolean") return v;
  if (v === "true" || v === "1") return true;
  if (v === "false" || v === "0") return false;
  return null;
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
    res.status(405).json({ success: false, error: "Method not allowed. Use POST." });
    return;
  }

  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error("Supabase configuration missing");
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Auth: X-API-Key + X-API-Password
    const apiKey = req.headers["x-api-key"] as string;
    const apiPassword = req.headers["x-api-password"] as string;

    if (!apiKey || !apiPassword) {
      res.status(401).json({
        success: false,
        error: "API Key and Password required in X-API-Key and X-API-Password headers",
      });
      return;
    }

    const { data: keyData, error: keyError } = await supabase
      .from("api_keys")
      .select("id, plant_id, api_password, is_active, expires_at, usage_count")
      .eq("api_key", apiKey)
      .single();

    if (keyError || !keyData) {
      console.log("[SCADA API] Invalid API key attempt");
      res.status(401).json({ success: false, error: "Invalid API credentials" });
      return;
    }

    if (!keyData.is_active) {
      res.status(401).json({ success: false, error: "API key has been revoked" });
      return;
    }

    if (keyData.expires_at && new Date(keyData.expires_at) < new Date()) {
      res.status(401).json({ success: false, error: "API key has expired" });
      return;
    }

    const hashedPassword = await hashPassword(apiPassword);
    if (keyData.api_password !== hashedPassword) {
      console.log("[SCADA API] Invalid password attempt for key:", apiKey.substring(0, 10));
      res.status(401).json({ success: false, error: "Invalid API credentials" });
      return;
    }

    if (!keyData.plant_id) {
      res.status(400).json({ success: false, error: "API key is not associated with a plant" });
      return;
    }

    const body: ScadaReadingRequest = req.body;
    const now = new Date().toISOString();

    // Insert SCADA reading
    const readingData = {
      plant_id: keyData.plant_id,
      recorded_at: now,
      kw_day: parseFloat_(body.kw_day),
      kw_month: parseFloat_(body.kw_month),
      kw_total: parseFloat_(body.kw_total),
      p_attiva_kw: parseFloat_(body.p_attiva_kw),
      p_reattiva_kva: parseFloat_(body.p_reattiva_kva),
      volt_f1: parseFloat_(body.volt_f1),
      volt_f2: parseFloat_(body.volt_f2),
      volt_f3: parseFloat_(body.volt_f3),
      amp_f1: parseFloat_(body.amp_f1),
      amp_f2: parseFloat_(body.amp_f2),
      amp_f3: parseFloat_(body.amp_f3),
      cosphi: parseFloat_(body.cosphi),
      livello_m: parseFloat_(body.livello_m),
      setpoint_m: parseFloat_(body.setpoint_m),
      pres_cond_m: parseFloat_(body.pres_cond_m),
      rpm: parseFloat_(body.rpm),
      servizio_automatico: parseBool(body.servizio_automatico),
      arresto_emergenza: parseBool(body.arresto_emergenza),
      arresto_lento: parseBool(body.arresto_lento),
      raw_ocr: body.raw_ocr || null,
      agent_version: body.agent_version || null,
    };

    const { data: insertedReading, error: insertError } = await supabase
      .from("scada_readings")
      .insert(readingData)
      .select()
      .single();

    if (insertError) {
      throw new Error(`Database error (scada_readings): ${insertError.message}`);
    }

    // Update production_logs for dashboard compatibility
    if (body.p_attiva_kw !== null && body.p_attiva_kw !== undefined) {
      const powerMw = (parseFloat_(body.p_attiva_kw) || 0) / 1000;
      const { error: logError } = await supabase
        .from("production_logs")
        .insert({
          plant_id: keyData.plant_id,
          power_output_mw: powerMw,
          timestamp: now,
        });

      if (logError) {
        console.warn("[SCADA API] Failed to update production_logs:", logError.message);
      }
    }

    // Update last_seen_at on power_plants
    const { error: plantError } = await supabase
      .from("power_plants")
      .update({ last_seen_at: now })
      .eq("id", keyData.plant_id);

    if (plantError) {
      console.warn("[SCADA API] Failed to update last_seen_at:", plantError.message);
    }

    // Increment API key usage
    await supabase
      .from("api_keys")
      .update({ usage_count: (keyData.usage_count || 0) + 1 })
      .eq("id", keyData.id);

    console.log("[SCADA API] Reading saved:", {
      plant_id: keyData.plant_id,
      p_attiva_kw: readingData.p_attiva_kw,
      recorded_at: now,
    });

    res.status(200).json({
      success: true,
      message: "SCADA reading saved successfully",
      data: {
        reading_id: insertedReading.id,
        plant_id: keyData.plant_id,
        recorded_at: now,
      },
    });

  } catch (error) {
    console.error("[SCADA API] Error:", error);
    res.status(500).json({
      success: false,
      error: error instanceof Error ? error.message : "Internal server error",
    });
  }
}
