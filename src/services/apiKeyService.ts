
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
   * Get all API keys
   */
  async getAll() {
    const { data, error } = await supabase
      .from("api_keys")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as ApiKey[];
  },

  /**
   * Get active API keys only
   */
  async getActive() {
    const { data, error } = await supabase
      .from("api_keys")
      .select("*")
      .eq("is_active", true)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data as ApiKey[];
  },

  /**
   * Get API key by ID
   */
  async getById(id: string) {
    const { data, error } = await supabase
      .from("api_keys")
      .select("*")
      .eq("id", id)
      .single();

    if (error) throw error;
    return data as ApiKey;
  },

  /**
   * Create new API key
   */
  async create(keyData: {
    key_name: string;
    description?: string;
    expires_at?: string;
  }) {
    const { data: { user } } = await supabase.auth.getUser();
    
    const apiKey = this.generateApiKey();
    
    const insertData: ApiKeyInsert = {
      key_name: keyData.key_name,
      api_key: apiKey,
      description: keyData.description || null,
      expires_at: keyData.expires_at || null,
      created_by: user?.id || null,
      is_active: true,
      usage_count: 0,
    };

    const { data, error } = await supabase
      .from("api_keys")
      .insert(insertData)
      .select()
      .single();

    if (error) throw error;
    return data as ApiKey;
  },

  /**
   * Update API key
   */
  async update(id: string, updates: ApiKeyUpdate) {
    const { data, error } = await supabase
      .from("api_keys")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data as ApiKey;
  },

  /**
   * Revoke (deactivate) API key
   */
  async revoke(id: string) {
    return this.update(id, { is_active: false });
  },

  /**
   * Reactivate API key
   */
  async activate(id: string) {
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
   * Validate API key (returns null if invalid)
   */
  async validate(apiKey: string) {
    const { data, error } = await supabase
      .from("api_keys")
      .select("*")
      .eq("api_key", apiKey)
      .eq("is_active", true)
      .single();

    if (error) return null;

    // Check if expired
    if (data.expires_at && new Date(data.expires_at) < new Date()) {
      return null;
    }

    return data as ApiKey;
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
