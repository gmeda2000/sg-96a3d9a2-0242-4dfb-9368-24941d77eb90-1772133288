
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type ProductionLog = Database["public"]["Tables"]["production_logs"]["Row"];
type ProductionLogInsert = Database["public"]["Tables"]["production_logs"]["Insert"];

export const productionService = {
  async getByPlantId(plantId: string, limit = 100) {
    const { data, error } = await supabase
      .from("production_logs")
      .select(`
        *,
        power_plants (
          name,
          capacity_mw
        )
      `)
      .eq("plant_id", plantId)
      .order("timestamp", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data as ProductionLog[];
  },

  async getRecent(limit = 50) {
    const { data, error } = await supabase
      .from("production_logs")
      .select(`
        *,
        power_plants (
          name,
          capacity_mw
        )
      `)
      .order("timestamp", { ascending: false })
      .limit(limit);

    if (error) throw error;
    return data as ProductionLog[];
  },

  async create(log: ProductionLogInsert) {
    const { data, error } = await supabase
      .from("production_logs")
      .insert(log)
      .select()
      .single();

    if (error) throw error;
    return data as ProductionLog;
  },

  async getStatsByDateRange(plantId: string, startDate: string, endDate: string) {
    const { data, error } = await supabase
      .from("production_logs")
      .select("power_output_mw, timestamp")
      .eq("plant_id", plantId)
      .gte("timestamp", startDate)
      .lte("timestamp", endDate)
      .order("timestamp", { ascending: true });

    if (error) throw error;
    return data;
  },

  async getTotalProduction() {
    const { data, error } = await supabase
      .from("production_logs")
      .select("power_output_mw")
      .order("timestamp", { ascending: false })
      .limit(1);

    if (error) throw error;
    return data?.[0]?.power_output_mw || 0;
  },

  async getProductionHistory(days = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const { data, error } = await supabase
      .from("production_logs")
      .select("power_output_mw, timestamp, plant_id")
      .gte("timestamp", startDate.toISOString())
      .order("timestamp", { ascending: true });

    if (error) throw error;
    return data;
  },
};
