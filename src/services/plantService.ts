
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type PowerPlant = Database["public"]["Tables"]["power_plants"]["Row"];
type PowerPlantInsert = Database["public"]["Tables"]["power_plants"]["Insert"];
type PowerPlantUpdate = Database["public"]["Tables"]["power_plants"]["Update"];

export const plantService = {
  async getAll() {
    const { data, error } = await supabase
      .from("power_plants")
      .select("*")
      .order("name", { ascending: true });

    if (error) throw error;
    return data as PowerPlant[];
  },

  async getById(id: string) {
    const { data, error } = await supabase
      .from("power_plants")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data as PowerPlant;
  },

  async create(plant: PowerPlantInsert) {
    const { data, error } = await supabase
      .from("power_plants")
      .insert(plant)
      .select()
      .single();

    if (error) throw error;
    return data as PowerPlant;
  },

  async update(id: string, updates: PowerPlantUpdate) {
    const { data, error } = await supabase
      .from("power_plants")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as PowerPlant;
  },

  async delete(id: string) {
    const { error } = await supabase
      .from("power_plants")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  },

  async getStats() {
    const plants = await this.getAll();
    const onlinePlants = plants.filter(p => p.status === "operational").length;
    const totalCapacity = plants.reduce((sum, p) => sum + p.capacity_mw, 0);

    return {
      totalPlants: plants.length,
      onlinePlants,
      totalCapacity,
    };
  },
};
