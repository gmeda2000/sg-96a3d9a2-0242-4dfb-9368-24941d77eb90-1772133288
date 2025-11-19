/*
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type PowerPlant = Database["public"]["Tables"]["power_plants"]["Row"];
type ProductionLog = Database["public"]["Tables"]["production_logs"]["Row"];
type Alert = Database["public"]["Tables"]["alerts"]["Row"];

// Fetch all power plants
export async function getPowerPlants() {
  const { data, error } = await supabase.from("power_plants").select("*");
  if (error) {
    console.error("Error fetching power plants:", error);
    return [];
  }
  return data;
}

// Fetch a single power plant by ID
export async function getPowerPlantById(id: string) {
  const { data, error } = await supabase
    .from("power_plants")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error(`Error fetching power plant with id ${id}:`, error);
    return null;
  }
  return data;
}

// Create a new power plant
export async function createPowerPlant(plant: Omit<PowerPlant, "id" | "created_at">) {
  const { data, error } = await supabase.from("power_plants").insert(plant).select().single();
    if (error) {
    console.error("Error creating power plant:", error);
    return null;
  }
  return data;
}

// Fetch production logs for a specific plant
export async function getProductionLogs(plantId: string, limit = 50) {
  const { data, error } = await supabase
    .from("production_logs")
    .select("*")
    .eq("plant_id", plantId)
    .order("timestamp", { ascending: false })
    .limit(limit);

  if (error) {
    console.error(`Error fetching production logs for plant ${plantId}:`, error);
    return [];
  }
  return data;
}

// Create a new production log
export async function createProductionLog(log: Omit<ProductionLog, "id">) {
    const { data, error } = await supabase.from("production_logs").insert(log).select().single();
    if (error) {
        console.error("Error creating production log:", error);
        return null;
    }
    return data;
}


// Fetch unresolved alerts
export async function getUnresolvedAlerts() {
  const { data, error } = await supabase
    .from("alerts")
    .select("*")
    .eq("resolved", false)
    .order("timestamp", { ascending: false });

  if (error) {
    console.error("Error fetching unresolved alerts:", error);
    return [];
  }
  return data;
}

// Mark an alert as resolved
export async function resolveAlert(id: string) {
  const { data, error } = await supabase
    .from("alerts")
    .update({ resolved: true, resolved_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error(`Error resolving alert ${id}:`, error);
    return null;
  }
  return data;
}


// Aggiungi una funzione per ottenere le statistiche generali
export async function getOverallStats() {
    const { data, error } = await supabase
        .from('power_plants')
        .select('total_energy_gwh:energy_production_gwh.sum()')
        .single();

    if (error) {
        console.error('Error fetching overall stats:', error.message);
        return { total_energy_gwh: 0 };
    }

    return {
        total_energy_gwh: data?.total_energy_gwh || 0,
    };
}
*/