
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Alert = Database["public"]["Tables"]["alerts"]["Row"];
type AlertInsert = Database["public"]["Tables"]["alerts"]["Insert"];
type AlertUpdate = Database["public"]["Tables"]["alerts"]["Update"];
type AlertConfiguration = Database["public"]["Tables"]["alert_configurations"]["Row"];
type AlertConfigurationInsert = Database["public"]["Tables"]["alert_configurations"]["Insert"];
type AlertConfigurationUpdate = Database["public"]["Tables"]["alert_configurations"]["Update"];

export const alertService = {
  async getAll(includeResolved = false) {
    let query = supabase
      .from("alerts")
      .select(`
        *,
        power_plants (
          name
        )
      `)
      .order("timestamp", { ascending: false });

    if (!includeResolved) {
      query = query.eq("resolved", false);
    }

    const { data, error } = await query;
    if (error) throw error;
    return data as Alert[];
  },

  async getByPlantId(plantId: string) {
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
    };

    if (notes) {
      updates.notes = notes;
    }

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
    const { error } = await supabase
      .from("alerts")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  },

  async getUnresolvedCount() {
    const { count, error } = await supabase
      .from("alerts")
      .select("*", { count: "exact", head: true })
      .eq("resolved", false);

    if (error) throw error;
    return count || 0;
  },

  // Alert Configurations
  async getConfigurations() {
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
  },

  async createConfiguration(config: AlertConfigurationInsert) {
    const { data, error } = await supabase
      .from("alert_configurations")
      .insert(config)
      .select()
      .single();

    if (error) throw error;
    return data as AlertConfiguration;
  },

  async updateConfiguration(id: string, updates: AlertConfigurationUpdate) {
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
