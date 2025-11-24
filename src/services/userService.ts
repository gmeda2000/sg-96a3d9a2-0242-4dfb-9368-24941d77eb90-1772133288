
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type Profile = Database["public"]["Tables"]["profiles"]["Row"];
type UserPlant = Database["public"]["Tables"]["user_plants"]["Row"];

export const userService = {
  async getCurrentUserProfile() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return null;

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("id", user.id);

    if (error) throw error;
    
    // Handle the case where no profile exists or multiple profiles exist
    if (!data || data.length === 0) return null;
    return data[0] as Profile;
  },

  async isSuperAdmin() {
    const profile = await this.getCurrentUserProfile();
    return profile?.role === "superadmin";
  },

  async getUserPlants(userId?: string) {
    const targetUserId = userId || (await supabase.auth.getUser()).data.user?.id;
    if (!targetUserId) return [];

    const { data, error } = await supabase
      .from("user_plants")
      .select(`
        *,
        power_plants (
          id,
          name,
          location,
          capacity_mw,
          type,
          status
        )
      `)
      .eq("user_id", targetUserId);

    if (error) throw error;
    return data || [];
  },

  async assignPlantToUser(userId: string, plantId: string) {
    const { data, error } = await supabase
      .from("user_plants")
      .insert({ user_id: userId, plant_id: plantId })
      .select();

    if (error) throw error;
    
    // Return the first inserted row
    if (!data || data.length === 0) throw new Error("Failed to assign plant");
    return data[0] as UserPlant;
  },

  async removePlantFromUser(userId: string, plantId: string) {
    const { error } = await supabase
      .from("user_plants")
      .delete()
      .eq("user_id", userId)
      .eq("plant_id", plantId);

    if (error) throw error;
    return true;
  },

  async getAllUsers() {
    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .order("email", { ascending: true });

    if (error) throw error;
    return (data || []) as Profile[];
  },

  async updateUserRole(userId: string, role: "user" | "superadmin") {
    const { data, error } = await supabase
      .from("profiles")
      .update({ role })
      .eq("id", userId)
      .select();

    if (error) throw error;
    
    // Return the first updated row
    if (!data || data.length === 0) throw new Error("Failed to update user role");
    return data[0] as Profile;
  },
};
