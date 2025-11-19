
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

if (!supabaseUrl || !supabaseAnonKey) {
  console.error("⚠️ Supabase credentials not found. Please add them to your .env.local file");
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true
  }
});

export type Database = {
  public: {
    Tables: {
      power_plants: {
        Row: {
          id: string;
          name: string;
          location: string;
          capacity_mw: number;
          status: "online" | "offline" | "maintenance";
          current_production_mw: number;
          efficiency_percent: number;
          uptime_percent: number;
          total_energy_gwh: number;
          last_maintenance: string;
          created_at: string;
          updated_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["power_plants"]["Row"], "id" | "created_at" | "updated_at">;
        Update: Partial<Database["public"]["Tables"]["power_plants"]["Insert"]>;
      };
      production_logs: {
        Row: {
          id: string;
          plant_id: string;
          timestamp: string;
          production_mw: number;
          efficiency_percent: number;
          water_flow_m3s: number;
          temperature_celsius: number;
          created_at: string;
        };
        Insert: Omit<Database["public"]["Tables"]["production_logs"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["production_logs"]["Insert"]>;
      };
      alerts: {
        Row: {
          id: string;
          plant_id: string;
          severity: "low" | "medium" | "high" | "critical";
          message: string;
          resolved: boolean;
          created_at: string;
          resolved_at: string | null;
        };
        Insert: Omit<Database["public"]["Tables"]["alerts"]["Row"], "id" | "created_at">;
        Update: Partial<Database["public"]["Tables"]["alerts"]["Insert"]>;
      };
    };
  };
};
