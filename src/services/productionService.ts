
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { userService } from "./userService";

type ProductionLog = Database["public"]["Tables"]["production_logs"]["Row"];
type ProductionLogInsert = Database["public"]["Tables"]["production_logs"]["Insert"];

export const productionService = {
  async getByPlantId(plantId: string, limit = 100) {
    const isSuperAdmin = await userService.isSuperAdmin();

    if (!isSuperAdmin) {
      const userPlants = await userService.getUserPlants();
      const hasAccess = userPlants.some(up => up.plant_id === plantId);
      if (!hasAccess) {
        throw new Error("You don't have access to this plant");
      }
    }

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
    const isSuperAdmin = await userService.isSuperAdmin();

    if (isSuperAdmin) {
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
    } else {
      const userPlants = await userService.getUserPlants();
      const plantIds = userPlants.map(up => up.plant_id);

      if (plantIds.length === 0) return [];

      const { data, error } = await supabase
        .from("production_logs")
        .select(`
          *,
          power_plants (
            name,
            capacity_mw
          )
        `)
        .in("plant_id", plantIds)
        .order("timestamp", { ascending: false })
        .limit(limit);

      if (error) throw error;
      return data as ProductionLog[];
    }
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
    const isSuperAdmin = await userService.isSuperAdmin();

    if (!isSuperAdmin) {
      const userPlants = await userService.getUserPlants();
      const hasAccess = userPlants.some(up => up.plant_id === plantId);
      if (!hasAccess) {
        throw new Error("You don't have access to this plant");
      }
    }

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
    const isSuperAdmin = await userService.isSuperAdmin();

    if (isSuperAdmin) {
      const { data, error } = await supabase
        .from("production_logs")
        .select("power_output_mw")
        .order("timestamp", { ascending: false })
        .limit(1);

      if (error) throw error;
      return data?.[0]?.power_output_mw || 0;
    } else {
      const userPlants = await userService.getUserPlants();
      const plantIds = userPlants.map(up => up.plant_id);

      if (plantIds.length === 0) return 0;

      const { data, error } = await supabase
        .from("production_logs")
        .select("power_output_mw")
        .in("plant_id", plantIds)
        .order("timestamp", { ascending: false })
        .limit(1);

      if (error) throw error;
      return data?.[0]?.power_output_mw || 0;
    }
  },

  async getProductionHistory(days = 7) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const isSuperAdmin = await userService.isSuperAdmin();

    if (isSuperAdmin) {
      const { data, error } = await supabase
        .from("production_logs")
        .select("power_output_mw, timestamp, plant_id")
        .gte("timestamp", startDate.toISOString())
        .order("timestamp", { ascending: true });

      if (error) throw error;
      return data;
    } else {
      const userPlants = await userService.getUserPlants();
      const plantIds = userPlants.map(up => up.plant_id);

      if (plantIds.length === 0) return [];

      const { data, error } = await supabase
        .from("production_logs")
        .select("power_output_mw, timestamp, plant_id")
        .in("plant_id", plantIds)
        .gte("timestamp", startDate.toISOString())
        .order("timestamp", { ascending: true });

      if (error) throw error;
      return data;
    }
  },
};
