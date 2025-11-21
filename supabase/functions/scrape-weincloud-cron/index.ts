
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, GET, OPTIONS',
};

async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!
    );

    console.log("Starting WeinCloud scraping...");

    // Fetch the WeinCloud dashboard page
    const targetUrl = "https://www.weincloud.net/dashboard/publish/archieasyaccess/SensoriProvincia_Losetta";
    
    const response = await fetch(targetUrl, {
      headers: {
        "User-Agent": "Mozilla/5.0 (compatible; SupabaseBot/1.0)",
        "Accept": "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch WeinCloud: ${response.statusText}`);
    }

    const html = await response.text();
    
    // Extract water flow value (l/s)
    const waterFlowRegex = /(\d+(?:\.\d+)?)\s*(?:l\/s|L\/s|liters\/sec)/i;
    const match = html.match(waterFlowRegex);

    if (!match) {
      // Try alternative patterns
      const altRegex = /(?:flow|portata|flusso).*?(\d+(?:\.\d+)?)/i;
      const altMatch = html.match(altRegex);
      
      if (!altMatch) {
        console.error("Water flow value not found in page");
        return new Response(JSON.stringify({ 
          success: false,
          error: "Water flow value not found" 
        }), {
          headers: { ...corsHeaders, "Content-Type": "application/json" },
          status: 404,
        });
      }
      
      const waterFlow = parseFloat(altMatch[1]);
      await saveProductionLog(supabase, waterFlow);
      
      return new Response(JSON.stringify({
        success: true,
        waterFlow,
        method: "alternative_regex"
      }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
        status: 200,
      });
    }

    const waterFlow = parseFloat(match[1]);
    console.log(`Scraped water flow: ${waterFlow} l/s`);

    // Save to database
    await saveProductionLog(supabase, waterFlow);

    return new Response(JSON.stringify({
      success: true,
      waterFlow,
      timestamp: new Date().toISOString(),
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 200,
    });

  } catch (error) {
    console.error("Scraping error:", error);
    return new Response(JSON.stringify({ 
      success: false,
      error: error.message 
    }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
      status: 500,
    });
  }
}

async function saveProductionLog(supabase: any, waterFlowLs: number) {
  // Get the first operational plant (or you can configure a specific plant ID)
  const { data: plants, error: plantError } = await supabase
    .from("power_plants")
    .select("id, capacity_mw")
    .eq("status", "operational")
    .limit(1);

  if (plantError || !plants || plants.length === 0) {
    throw new Error("No operational plants found");
  }

  const plant = plants[0];
  
  // Calculate estimated power from water flow
  // Power (kW) = 9.81 × Q (m³/s) × H (m) × η
  // Assuming: Head height = 10m, Efficiency = 85%
  const flowM3s = waterFlowLs / 1000;
  const powerKw = 9.81 * flowM3s * 10 * 0.85;
  const powerMw = powerKw / 1000;

  // Insert production log
  const { error: insertError } = await supabase
    .from("production_logs")
    .insert({
      plant_id: plant.id,
      power_output_mw: powerMw,
      water_flow_m3s: flowM3s,
      timestamp: new Date().toISOString(),
      efficiency: 85,
    });

  if (insertError) {
    throw new Error(`Failed to insert production log: ${insertError.message}`);
  }

  console.log(`Production log saved: ${waterFlowLs} l/s -> ${powerMw.toFixed(3)} MW`);
}

serve(handler);
