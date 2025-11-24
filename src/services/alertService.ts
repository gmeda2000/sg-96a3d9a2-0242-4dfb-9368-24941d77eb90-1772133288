
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { userService } from "./userService";

type Alert = Database["public"]["Tables"]["alerts"]["Row"];
type AlertInsert = Database["public"]["Tables"]["alerts"]["Insert"];
type AlertUpdate = Database["public"]["Tables"]["alerts"]["Update"];
type AlertConfiguration = Database["public"]["Tables"]["alert_configurations"]["Row"];
type AlertConfigurationInsert = Database["public"]["Tables"]["alert_configurations"]["Insert"];
type AlertConfigurationUpdate = Database["public"]["Tables"]["alert_configurations"]["Update"];

export const alertService = {
  async getAll(includeResolved = false) {
    const isSuperAdmin = await userService.isSuperAdmin();

    let query = supabase
      .from("alerts")
      .select(`
        *,
        power_plants (
          name
        )
      `);

    if (!isSuperAdmin) {
      const userPlants = await userService.getUserPlants();
      const plantIds = userPlants.map(up => up.plant_id);

      if (plantIds.length === 0) return [];

      query = query.in("plant_id", plantIds);
    }

    if (!includeResolved) {
      query = query.eq("resolved", false);
    }

    query = query.order("timestamp", { ascending: false });

    const { data, error } = await query;
    if (error) throw error;
    return data as Alert[];
  },

  async getByPlantId(plantId: string) {
    const isSuperAdmin = await userService.isSuperAdmin();

    if (!isSuperAdmin) {
      const userPlants = await userService.getUserPlants();
      const hasAccess = userPlants.some(up => up.plant_id === plantId);
      if (!hasAccess) {
        throw new Error("You don't have access to this plant");
      }
    }

    const { data, error } = await supabase
      .from("alerts")
      .select("*")
      .eq("plant_id", plantId)
      .order("timestamp", { ascending: false });

    if (error) throw error;
    return data as Alert[];
  },

  async create(alert: AlertInsert) {
    const { data, error } = await supabase
      .from("alerts")
      .insert(alert)
      .select()
      .single();

    if (error) throw error;
    return data as Alert;
  },

  async resolve(id: string, notes?: string) {
    const updates: AlertUpdate = {
      resolved: true,
      resolved_at: new Date().toISOString(),
      notes: notes,
    };

    const { data, error } = await supabase
      .from("alerts")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as Alert;
  },

  async delete(id: string) {
    const isSuperAdmin = await userService.isSuperAdmin();
    if (!isSuperAdmin) {
      throw new Error("Only superadmins can delete alerts");
    }

    const { error } = await supabase
      .from("alerts")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  },

  async getUnresolvedCount() {
    const isSuperAdmin = await userService.isSuperAdmin();

    if (isSuperAdmin) {
      const { count, error } = await supabase
        .from("alerts")
        .select("*", { count: "exact", head: true })
        .eq("resolved", false);

      if (error) throw error;
      return count || 0;
    } else {
      const userPlants = await userService.getUserPlants();
      const plantIds = userPlants.map(up => up.plant_id);

      if (plantIds.length === 0) return 0;

      const { count, error } = await supabase
        .from("alerts")
        .select("*", { count: "exact", head: true })
        .in("plant_id", plantIds)
        .eq("resolved", false);

      if (error) throw error;
      return count || 0;
    }
  },

  async getConfigurations() {
    const isSuperAdmin = await userService.isSuperAdmin();

    if (isSuperAdmin) {
      const { data, error } = await supabase
        .from("alert_configurations")
        .select(`
          *,
          power_plants (
            name
          )
        `)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as AlertConfiguration[];
    } else {
      const userPlants = await userService.getUserPlants();
      const plantIds = userPlants.map(up => up.plant_id);

      if (plantIds.length === 0) return [];

      const { data, error } = await supabase
        .from("alert_configurations")
        .select(`
          *,
          power_plants (
            name
          )
        `)
        .in("plant_id", plantIds)
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as AlertConfiguration[];
    }
  },

  async createConfiguration(config: AlertConfigurationInsert) {
    const isSuperAdmin = await userService.isSuperAdmin();
    if (!isSuperAdmin) {
      throw new Error("Only superadmins can create alert configurations");
    }

    const { data, error } = await supabase
      .from("alert_configurations")
      .insert(config)
      .select()
      .single();

    if (error) throw error;
    return data as AlertConfiguration;
  },

  async updateConfiguration(id: string, updates: AlertConfigurationUpdate) {
    const isSuperAdmin = await userService.isSuperAdmin();
    if (!isSuperAdmin) {
      throw new Error("Only superadmins can update alert configurations");
    }

    const { data, error } = await supabase
      .from("alert_configurations")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as AlertConfiguration;
  },

  async deleteConfiguration(id: string) {
    const isSuperAdmin = await userService.isSuperAdmin();
    if (!isSuperAdmin) {
      throw new Error("Only superadmins can delete alert configurations");
    }

    const { error } = await supabase
      .from("alert_configurations")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  },

  async toggleConfiguration(id: string, enabled: boolean) {
    return this.updateConfiguration(id, { enabled });
  },
};
