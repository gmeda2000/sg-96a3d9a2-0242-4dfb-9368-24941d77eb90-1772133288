
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { userService } from "./userService";

type ProductionLog = Database["public"]["Tables"]["production_logs"]["Row"];
type ProductionLogInsert = Database["public"]["Tables"]["production_logs"]["Insert"];

export const productionService = {
  async getByPlantId(plantId: string, limit: number = 50) {
    // Check if user has access to this plant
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
          location,
          capacity_mw,
          type
        )
      `)
      .eq("plant_id", plantId)
      .order("timestamp", { ascending: false })
      .limit(limit);

    if (error) throw error;
    
    // Add aggregation metadata
    const enhancedData = (data || []).map(log => ({
      ...log,
      record_count: (log as any).record_count || 1,
      is_aggregated: ((log as any).record_count || 1) > 1,
      aggregation_type: ((log as any).record_count || 1) > 1 ? 'AVG' : 'RAW'
    }));
    
    return enhancedData;
  },

  async getRecent(limit: number = 50) {
    // Check user permissions
    const isSuperAdmin = await userService.isSuperAdmin();
    
    let query = supabase
      .from("production_logs")
      .select(`
        *,
        power_plants (
          name,
          location,
          capacity_mw,
          type
        )
      `);

    // Filter by user's assigned plants if not superadmin
    if (!isSuperAdmin) {
      const userPlants = await userService.getUserPlants();
      const plantIds = userPlants.map(up => up.plant_id);
      
      if (plantIds.length === 0) {
        return []; // User has no plants assigned
      }
      
      query = query.in("plant_id", plantIds);
    }

    const { data, error } = await query
      .order("timestamp", { ascending: false })
      .limit(limit);

    if (error) throw error;
    
    // Add aggregation metadata - check if records are aggregated
    const enhancedData = (data || []).map(log => ({
      ...log,
      record_count: (log as any).record_count || 1,
      is_aggregated: ((log as any).record_count || 1) > 1,
      aggregation_type: ((log as any).record_count || 1) > 1 ? 'AVG' : 'RAW'
    }));
    
    return enhancedData;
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
      // Get ALL production logs and sum them
      const { data, error } = await supabase
        .from("production_logs")
        .select("power_output_mw");

      if (error) throw error;
      
      // Sum all power output values
      const total = (data || []).reduce((sum, log) => sum + (log.power_output_mw || 0), 0);
      return total;
    } else {
      const userPlants = await userService.getUserPlants();
      const plantIds = userPlants.map(up => up.plant_id);

      if (plantIds.length === 0) return 0;

      // Get ALL production logs for user's plants and sum them
      const { data, error } = await supabase
        .from("production_logs")
        .select("power_output_mw")
        .in("plant_id", plantIds);

      if (error) throw error;
      
      // Sum all power output values
      const total = (data || []).reduce((sum, log) => sum + (log.power_output_mw || 0), 0);
      return total;
    }
  },

  async getTodayProduction() {
    // Get today's date range (start and end of day)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const startOfDay = today.toISOString();
    
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const endOfDay = tomorrow.toISOString();

    const isSuperAdmin = await userService.isSuperAdmin();

    if (isSuperAdmin) {
      // Get production logs for today and sum them
      const { data, error } = await supabase
        .from("production_logs")
        .select("power_output_mw")
        .gte("timestamp", startOfDay)
        .lt("timestamp", endOfDay);

      if (error) throw error;
      
      // Sum all power output values for today
      const total = (data || []).reduce((sum, log) => sum + (log.power_output_mw || 0), 0);
      return total;
    } else {
      const userPlants = await userService.getUserPlants();
      const plantIds = userPlants.map(up => up.plant_id);

      if (plantIds.length === 0) return 0;

      // Get production logs for today for user's plants and sum them
      const { data, error } = await supabase
        .from("production_logs")
        .select("power_output_mw")
        .in("plant_id", plantIds)
        .gte("timestamp", startOfDay)
        .lt("timestamp", endOfDay);

      if (error) throw error;
      
      // Sum all power output values for today
      const total = (data || []).reduce((sum, log) => sum + (log.power_output_mw || 0), 0);
      return total;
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
