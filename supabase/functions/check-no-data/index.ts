/**
 * check-no-data — Supabase Edge Function (cron every 15 min)
 *
 * Checks all power plants for missing SCADA data.
 * If no reading in the last THRESHOLD_MINUTES, creates a critical alert.
 *
 * Deploy:  supabase functions deploy check-no-data
 * Schedule via Supabase dashboard → Edge Functions → Cron: "* /15 * * * *"
 */

import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

const THRESHOLD_MINUTES = 30;

serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    // Get all operational power plants
    const { data: plants, error: plantsError } = await supabase
      .from("power_plants")
      .select("id, name, last_seen_at")
      .eq("status", "operational");

    if (plantsError) throw plantsError;
    if (!plants || plants.length === 0) {
      return new Response(
        JSON.stringify({ success: true, message: "No operational plants found", checked: 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const cutoff = new Date(Date.now() - THRESHOLD_MINUTES * 60 * 1000).toISOString();
    const results: { plant: string; hasData: boolean; alertCreated: boolean }[] = [];

    for (const plant of plants) {
      // Check for recent SCADA reading
      const { data: recent, error: readingError } = await supabase
        .from("scada_readings" as any)
        .select("id")
        .eq("plant_id", plant.id)
        .gte("recorded_at", cutoff)
        .limit(1);

      if (readingError) {
        console.error(`Error checking readings for ${plant.name}:`, readingError.message);
        continue;
      }

      const hasData = recent && recent.length > 0;

      if (!hasData) {
        // Check if unresolved alert already exists (avoid duplicates)
        const { data: existing } = await supabase
          .from("alerts")
          .select("id")
          .eq("plant_id", plant.id)
          .eq("resolved", false)
          .ilike("title", "Nessun dato SCADA%")
          .limit(1);

        if (!existing || existing.length === 0) {
          const { error: alertError } = await supabase
            .from("alerts")
            .insert({
              plant_id: plant.id,
              title: "Nessun dato SCADA",
              message: `Nessuna lettura SCADA ricevuta negli ultimi ${THRESHOLD_MINUTES} minuti dall'impianto "${plant.name}". Verificare l'agente HydroWatch.`,
              severity: "critical",
              resolved: false,
              timestamp: new Date().toISOString(),
            });

          if (alertError) {
            console.error(`Error creating alert for ${plant.name}:`, alertError.message);
          }

          results.push({ plant: plant.name, hasData: false, alertCreated: !alertError });
          console.log(`[check-no-data] ALERT created for plant: ${plant.name}`);
        } else {
          results.push({ plant: plant.name, hasData: false, alertCreated: false });
          console.log(`[check-no-data] No data for ${plant.name} but alert already exists`);
        }
      } else {
        results.push({ plant: plant.name, hasData: true, alertCreated: false });
        console.log(`[check-no-data] OK: ${plant.name}`);
      }
    }

    const noDataCount = results.filter(r => !r.hasData).length;
    const alertsCreated = results.filter(r => r.alertCreated).length;

    return new Response(
      JSON.stringify({
        success: true,
        checked: plants.length,
        noData: noDataCount,
        alertsCreated,
        results,
        threshold_minutes: THRESHOLD_MINUTES,
        timestamp: new Date().toISOString(),
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );

  } catch (error: any) {
    console.error("[check-no-data] Fatal error:", error);
    return new Response(
      JSON.stringify({ success: false, error: error.message }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" }, status: 500 }
    );
  }
});
