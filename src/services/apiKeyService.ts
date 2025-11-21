
import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";

type ApiKey = Database["public"]["Tables"]["api_keys"]["Row"];
type ApiKeyInsert = Database["public"]["Tables"]["api_keys"]["Insert"];
type ApiKeyUpdate = Database["public"]["Tables"]["api_keys"]["Update"];

export const apiKeyService = {
  /**
   * Generate a new API key
   */
  generateApiKey(): string {
    const randomBytes = new Uint8Array(32);
    crypto.getRandomValues(randomBytes);
    const hex = Array.from(randomBytes)
      .map(b => b.toString(16).padStart(2, "0"))
      .join("");
    return `sk_${hex}`;
  },

  /**
   * Generate a secure API password
   */
  generateApiPassword(): string {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghjkmnpqrstuvwxyz23456789!@#$%^&*";
    const randomBytes = new Uint8Array(24);
    crypto.getRandomValues(randomBytes);
    return Array.from(randomBytes)
      .map(byte => chars[byte % chars.length])
      .join("");
  },

  /**
   * Simple hash function for password (browser-compatible)
   * In production, use bcrypt or similar on the server side
   */
  async hashPassword(password: string): Promise<string> {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);
    const hashBuffer = await crypto.subtle.digest("SHA-256", data);
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    return hashArray.map(b => b.toString(16).padStart(2, "0")).join("");
  },

  /**
   * Get all API keys with plant information
   */
  async getAll() {
    const { data, error } = await supabase
      .from("api_keys")
      .select(`
        *,
        power_plants (
          id,
          name,
          type,
          status
        )
      `)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as any[];
  },

  /**
   * Get active API keys only
   */
  async getActive() {
    const { data, error } = await supabase
      .from("api_keys")
      .select(`
        *,
        power_plants (
          id,
          name,
          type,
          status
        )
      `)
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as any[];
  },

  /**
   * Get API key by plant ID
   */
  async getByPlantId(plantId: string) {
    const { data, error } = await supabase
      .from("api_keys")
      .select(`
        *,
        power_plants (
          id,
          name,
          type,
          status
        )
      `)
      .eq("plant_id", plantId)
      .eq("is_active", true)
      .single();

    if (error) {
      if (error.code === "PGRST116") return null;
      throw error;
    }
    return data as any;
  },

  /**
   * Get API key by ID
   */
  async getById(id: string) {
    const { data, error } = await supabase
      .from("api_keys")
      .select(`
        *,
        power_plants (
          id,
          name,
          type,
          status
        )
      `)
      .eq("id", id)
      .single();

    if (error) throw error;
    return data as any;
  },

  /**
   * Create new API key for a specific plant with password
   * Only one active API key per plant is allowed
   */
  async create(keyData: {
    plant_id: string;
    key_name: string;
    description?: string;
    expires_at?: string;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    
    // Check if plant already has an active API key
    const existingKey = await this.getByPlantId(keyData.plant_id);
    if (existingKey) {
      throw new Error("This plant already has an active API key. Revoke it first or create a new one (which will replace it).");
    }

    const apiKey = this.generateApiKey();
    const apiPassword = this.generateApiPassword();
    const hashedPassword = await this.hashPassword(apiPassword);
    
    const insertData: ApiKeyInsert = {
      plant_id: keyData.plant_id,
      key_name: keyData.key_name,
      api_key: apiKey,
      api_password: hashedPassword,
      description: keyData.description || null,
      expires_at: keyData.expires_at || null,
      created_by: user?.id || null,
      is_active: true,
      usage_count: 0,
    };

    const { data, error } = await supabase
      .from("api_keys")
      .insert(insertData)
      .select(`
        *,
        power_plants (
          id,
          name,
          type,
          status
        )
      `)
      .single();

    if (error) throw error;
    
    // Return data with plain password (only time it's visible)
    return {
      ...data,
      plain_password: apiPassword,
    };
  },

  /**
   * Update API key
   */
  async update(id: string, updates: ApiKeyUpdate) {
    const { data, error } = await supabase
      .from("api_keys")
      .update(updates)
      .eq("id", id)
      .select(`
        *,
        power_plants (
          id,
          name,
          type,
          status
        )
      `)
      .single();

    if (error) throw error;
    return data as any;
  },

  /**
   * Revoke (deactivate) API key
   */
  async revoke(id: string) {
    return this.update(id, { is_active: false });
  },

  /**
   * Reactivate API key (only if no other active key for the plant)
   */
  async activate(id: string) {
    const key = await this.getById(id);
    if (!key.plant_id) {
      throw new Error("Cannot activate key without associated plant");
    }

    // Check if plant already has an active key
    const existingKey = await this.getByPlantId(key.plant_id);
    if (existingKey && existingKey.id !== id) {
      throw new Error("This plant already has an active API key. Revoke it first.");
    }

    return this.update(id, { is_active: true });
  },

  /**
   * Delete API key permanently
   */
  async delete(id: string) {
    const { error } = await supabase
      .from("api_keys")
      .delete()
      .eq("id", id);

    if (error) throw error;
    return true;
  },

  /**
   * Validate API key and password combination
   */
  async validate(apiKey: string, apiPassword: string) {
    const { data, error } = await supabase
      .from("api_keys")
      .select(`
        *,
        power_plants (
          id,
          name,
          type,
          status
        )
      `)
      .eq("api_key", apiKey)
      .eq("is_active", true)
      .single();

    if (error) return null;

    // Check if expired
    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      return null;
    }

    // Verify password
    const hashedPassword = await this.hashPassword(apiPassword);
    if (data.api_password !== hashedPassword) {
      return null;
    }

    return data as any;
  },

  /**
   * Increment usage count
   */
  async incrementUsage(apiKey: string) {
    const { error } = await supabase.rpc("increment_api_key_usage", {
      key_value: apiKey,
    });

    if (error) console.error("Failed to increment usage:", error);
  },

  /**
   * Get API key statistics
   */
  async getStats() {
    const keys = await this.getAll();
    const activeKeys = keys.filter(k => k.is_active).length;
    const totalUsage = keys.reduce((sum, k) => sum + (k.usage_count || 0), 0);
    const expiredKeys = keys.filter(
      k => k.expires_at && new Date(k.expires_at) < new Date()
    ).length;

    return {
      total: keys.length,
      active: activeKeys,
      revoked: keys.length - activeKeys,
      expired: expiredKeys,
      totalUsage,
    };
  },
};
