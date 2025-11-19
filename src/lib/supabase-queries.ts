import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type PowerPlant = Database["public"]["Tables"]["power_plants"]["Row"];
type ProductionLog = Database["public"]["Tables"]["production_logs"]["Row"];
type Alert = Database["public"]["Tables"]["alerts"]["Row"];

export const getPowerPlants = async () => {
  const { data, error } = await supabase
    .from("power_plants")
    .select("*")
    .order("name");

  if (error) {
    console.error("Error fetching power plants:", error);
    return [];
  }

  return data as PowerPlant[];
};

export const getPowerPlantById = async (id: string) => {
  const { data, error } = await supabase
    .from("power_plants")
    .select("*")
    .eq("id", id)
    .single();

  if (error) {
    console.error("Error fetching power plant:", error);
    return null;
  }

  return data as PowerPlant;
};

export const updatePowerPlant = async (
  id: string,
  updates: Database["public"]["Tables"]["power_plants"]["Update"]
) => {
  const { data, error } = await supabase
    .from("power_plants")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error updating power plant:", error);
    throw error;
  }

  return data as PowerPlant;
};

export const getProductionLogs = async (plantId: string, limit = 100) => {
  const { data, error } = await supabase
    .from("production_logs")
    .select("*")
    .eq("plant_id", plantId)
    .order("timestamp", { ascending: false })
    .limit(limit);

  if (error) {
    console.error("Error fetching production logs:", error);
    return [];
  }

  return data as ProductionLog[];
};

export const createProductionLog = async (
  log: Database["public"]["Tables"]["production_logs"]["Insert"]
) => {
  const { data, error } = await supabase
    .from("production_logs")
    .insert(log)
    .select()
    .single();

  if (error) {
    console.error("Error creating production log:", error);
    throw error;
  }

  return data as ProductionLog;
};

export const getActiveAlerts = async () => {
  const { data, error } = await supabase
    .from("alerts")
    .select("*")
    .eq("resolved", false)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error fetching alerts:", error);
    return [];
  }

  return data as Alert[];
};

export const resolveAlert = async (id: string) => {
  const { data, error } = await supabase
    .from("alerts")
    .update({ resolved: true, resolved_at: new Date().toISOString() })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    console.error("Error resolving alert:", error);
    throw error;
  }

  return data as Alert;
};

export const getTotalProduction = async () => {
  const { data, error } = await supabase
    .from("power_plants")
    .select("total_energy_gwh");

  if (error) {
    console.error("Error fetching total production:", error);
    return 0;
  }

  return data.reduce((sum, plant) => sum + plant.total_energy_gwh, 0);
};
