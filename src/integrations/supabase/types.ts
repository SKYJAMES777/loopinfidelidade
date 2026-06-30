export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      customer_visits: {
        Row: {
          card_id: string
          created_at: string
          created_by: string | null
          establishment_id: string
          id: string
          note: string | null
          source: string
        }
        Insert: {
          card_id: string
          created_at?: string
          created_by?: string | null
          establishment_id: string
          id?: string
          note?: string | null
          source?: string
        }
        Update: {
          card_id?: string
          created_at?: string
          created_by?: string | null
          establishment_id?: string
          id?: string
          note?: string | null
          source?: string
        }
        Relationships: [
          {
            foreignKeyName: "customer_visits_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "wallet_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "customer_visits_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
        ]
      }
      establishments: {
        Row: {
          address: string | null
          address_number: string | null
          business_days: string[] | null
          business_hours: string | null
          cep: string | null
          city: string | null
          cnpj: string | null
          created_at: string
          description: string | null
          email: string | null
          fantasy_name: string | null
          formatted_address: string | null
          id: string
          latitude: number | null
          legal_name: string | null
          logo_url: string | null
          longitude: number | null
          name: string
          neighborhood: string | null
          owner_id: string
          phone: string | null
          place_id: string | null
          preferences: Json
          slug: string | null
          state: string | null
          system_preferences: Json
          updated_at: string
          wallet_design: Json
          whatsapp: string | null
        }
        Insert: {
          address?: string | null
          address_number?: string | null
          business_days?: string[] | null
          business_hours?: string | null
          cep?: string | null
          city?: string | null
          cnpj?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          fantasy_name?: string | null
          formatted_address?: string | null
          id?: string
          latitude?: number | null
          legal_name?: string | null
          logo_url?: string | null
          longitude?: number | null
          name: string
          neighborhood?: string | null
          owner_id: string
          phone?: string | null
          place_id?: string | null
          preferences?: Json
          slug?: string | null
          state?: string | null
          system_preferences?: Json
          updated_at?: string
          wallet_design?: Json
          whatsapp?: string | null
        }
        Update: {
          address?: string | null
          address_number?: string | null
          business_days?: string[] | null
          business_hours?: string | null
          cep?: string | null
          city?: string | null
          cnpj?: string | null
          created_at?: string
          description?: string | null
          email?: string | null
          fantasy_name?: string | null
          formatted_address?: string | null
          id?: string
          latitude?: number | null
          legal_name?: string | null
          logo_url?: string | null
          longitude?: number | null
          name?: string
          neighborhood?: string | null
          owner_id?: string
          phone?: string | null
          place_id?: string | null
          preferences?: Json
          slug?: string | null
          state?: string | null
          system_preferences?: Json
          updated_at?: string
          wallet_design?: Json
          whatsapp?: string | null
        }
        Relationships: []
      }
      geofence_campaigns: {
        Row: {
          body: string
          cooldown_minutes: number
          created_at: string
          enabled: boolean
          establishment_id: string
          id: string
          name: string
          radius_m: number
          title: string
          updated_at: string
          url: string | null
        }
        Insert: {
          body: string
          cooldown_minutes?: number
          created_at?: string
          enabled?: boolean
          establishment_id: string
          id?: string
          name: string
          radius_m?: number
          title: string
          updated_at?: string
          url?: string | null
        }
        Update: {
          body?: string
          cooldown_minutes?: number
          created_at?: string
          enabled?: boolean
          establishment_id?: string
          id?: string
          name?: string
          radius_m?: number
          title?: string
          updated_at?: string
          url?: string | null
        }
        Relationships: []
      }
      geofence_triggers: {
        Row: {
          campaign_id: string
          distance_m: number | null
          establishment_id: string
          id: string
          latitude: number | null
          longitude: number | null
          triggered_at: string
          user_id: string
        }
        Insert: {
          campaign_id: string
          distance_m?: number | null
          establishment_id: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          triggered_at?: string
          user_id: string
        }
        Update: {
          campaign_id?: string
          distance_m?: number | null
          establishment_id?: string
          id?: string
          latitude?: number | null
          longitude?: number | null
          triggered_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "geofence_triggers_campaign_id_fkey"
            columns: ["campaign_id"]
            isOneToOne: false
            referencedRelation: "geofence_campaigns"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          amount_cents: number
          created_at: string
          due_at: string | null
          id: string
          paid_at: string | null
          payment_method: string
          plan_id: string | null
          status: string
          subscription_id: string | null
          user_id: string
          whatsapp_addon: boolean
        }
        Insert: {
          amount_cents: number
          created_at?: string
          due_at?: string | null
          id?: string
          paid_at?: string | null
          payment_method: string
          plan_id?: string | null
          status?: string
          subscription_id?: string | null
          user_id: string
          whatsapp_addon?: boolean
        }
        Update: {
          amount_cents?: number
          created_at?: string
          due_at?: string | null
          id?: string
          paid_at?: string | null
          payment_method?: string
          plan_id?: string | null
          status?: string
          subscription_id?: string | null
          user_id?: string
          whatsapp_addon?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "invoices_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "invoices_subscription_id_fkey"
            columns: ["subscription_id"]
            isOneToOne: false
            referencedRelation: "subscriptions"
            referencedColumns: ["id"]
          },
        ]
      }
      plans: {
        Row: {
          active: boolean
          card_limit: number
          created_at: string
          id: string
          name: string
          price_cents: number
          sort_order: number
          updated_at: string
        }
        Insert: {
          active?: boolean
          card_limit: number
          created_at?: string
          id: string
          name: string
          price_cents: number
          sort_order?: number
          updated_at?: string
        }
        Update: {
          active?: boolean
          card_limit?: number
          created_at?: string
          id?: string
          name?: string
          price_cents?: number
          sort_order?: number
          updated_at?: string
        }
        Relationships: []
      }
      point_transactions: {
        Row: {
          amount: number
          card_id: string
          created_at: string
          created_by: string | null
          establishment_id: string
          id: string
          note: string | null
          type: Database["public"]["Enums"]["point_tx_type"]
        }
        Insert: {
          amount: number
          card_id: string
          created_at?: string
          created_by?: string | null
          establishment_id: string
          id?: string
          note?: string | null
          type: Database["public"]["Enums"]["point_tx_type"]
        }
        Update: {
          amount?: number
          card_id?: string
          created_at?: string
          created_by?: string | null
          establishment_id?: string
          id?: string
          note?: string | null
          type?: Database["public"]["Enums"]["point_tx_type"]
        }
        Relationships: [
          {
            foreignKeyName: "point_transactions_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "wallet_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "point_transactions_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          name: string | null
          plan: string
          tenant: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          enabled?: boolean
          id: string
          name?: string | null
          plan?: string
          tenant?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          name?: string | null
          plan?: string
          tenant?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      push_subscriptions: {
        Row: {
          auth: string
          created_at: string
          endpoint: string
          id: string
          p256dh: string
          updated_at: string
          user_agent: string | null
          user_id: string
        }
        Insert: {
          auth: string
          created_at?: string
          endpoint: string
          id?: string
          p256dh: string
          updated_at?: string
          user_agent?: string | null
          user_id: string
        }
        Update: {
          auth?: string
          created_at?: string
          endpoint?: string
          id?: string
          p256dh?: string
          updated_at?: string
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      qr_codes: {
        Row: {
          card_id: string | null
          code: string
          created_at: string
          enabled: boolean
          establishment_id: string
          id: string
          type: Database["public"]["Enums"]["qr_code_type"]
          updated_at: string
        }
        Insert: {
          card_id?: string | null
          code: string
          created_at?: string
          enabled?: boolean
          establishment_id: string
          id?: string
          type: Database["public"]["Enums"]["qr_code_type"]
          updated_at?: string
        }
        Update: {
          card_id?: string | null
          code?: string
          created_at?: string
          enabled?: boolean
          establishment_id?: string
          id?: string
          type?: Database["public"]["Enums"]["qr_code_type"]
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "qr_codes_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "wallet_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "qr_codes_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
        ]
      }
      rewards: {
        Row: {
          active: boolean
          cost_points: number
          created_at: string
          description: string | null
          establishment_id: string
          id: string
          image_url: string | null
          name: string
          updated_at: string
          validity_days: number
        }
        Insert: {
          active?: boolean
          cost_points: number
          created_at?: string
          description?: string | null
          establishment_id: string
          id?: string
          image_url?: string | null
          name: string
          updated_at?: string
          validity_days?: number
        }
        Update: {
          active?: boolean
          cost_points?: number
          created_at?: string
          description?: string | null
          establishment_id?: string
          id?: string
          image_url?: string | null
          name?: string
          updated_at?: string
          validity_days?: number
        }
        Relationships: [
          {
            foreignKeyName: "rewards_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
        ]
      }
      subscriptions: {
        Row: {
          canceled_at: string | null
          created_at: string
          current_period_end: string
          current_period_start: string
          id: string
          payment_method: string | null
          plan_id: string
          status: string
          trial_ends_at: string | null
          updated_at: string
          user_id: string
          whatsapp_addon: boolean
        }
        Insert: {
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string
          current_period_start?: string
          id?: string
          payment_method?: string | null
          plan_id: string
          status?: string
          trial_ends_at?: string | null
          updated_at?: string
          user_id: string
          whatsapp_addon?: boolean
        }
        Update: {
          canceled_at?: string | null
          created_at?: string
          current_period_end?: string
          current_period_start?: string
          id?: string
          payment_method?: string | null
          plan_id?: string
          status?: string
          trial_ends_at?: string | null
          updated_at?: string
          user_id?: string
          whatsapp_addon?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "subscriptions_plan_id_fkey"
            columns: ["plan_id"]
            isOneToOne: false
            referencedRelation: "plans"
            referencedColumns: ["id"]
          },
        ]
      }
      user_roles: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      voucher_redemptions: {
        Row: {
          card_id: string
          establishment_id: string
          id: string
          redeemed_at: string
          redeemed_by: string | null
          voucher_id: string
        }
        Insert: {
          card_id: string
          establishment_id: string
          id?: string
          redeemed_at?: string
          redeemed_by?: string | null
          voucher_id: string
        }
        Update: {
          card_id?: string
          establishment_id?: string
          id?: string
          redeemed_at?: string
          redeemed_by?: string | null
          voucher_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "voucher_redemptions_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "wallet_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voucher_redemptions_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "voucher_redemptions_voucher_id_fkey"
            columns: ["voucher_id"]
            isOneToOne: false
            referencedRelation: "vouchers"
            referencedColumns: ["id"]
          },
        ]
      }
      vouchers: {
        Row: {
          card_id: string
          cost_points: number
          created_at: string
          establishment_id: string
          expires_at: string
          id: string
          issued_at: string
          reward_id: string
          reward_name_snapshot: string
          status: string
          token: string
          updated_at: string
          used_at: string | null
          used_by: string | null
        }
        Insert: {
          card_id: string
          cost_points: number
          created_at?: string
          establishment_id: string
          expires_at: string
          id?: string
          issued_at?: string
          reward_id: string
          reward_name_snapshot: string
          status?: string
          token?: string
          updated_at?: string
          used_at?: string | null
          used_by?: string | null
        }
        Update: {
          card_id?: string
          cost_points?: number
          created_at?: string
          establishment_id?: string
          expires_at?: string
          id?: string
          issued_at?: string
          reward_id?: string
          reward_name_snapshot?: string
          status?: string
          token?: string
          updated_at?: string
          used_at?: string | null
          used_by?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "vouchers_card_id_fkey"
            columns: ["card_id"]
            isOneToOne: false
            referencedRelation: "wallet_cards"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vouchers_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "vouchers_reward_id_fkey"
            columns: ["reward_id"]
            isOneToOne: false
            referencedRelation: "rewards"
            referencedColumns: ["id"]
          },
        ]
      }
      wallet_cards: {
        Row: {
          created_at: string
          customer_birth_date: string | null
          customer_cpf: string | null
          customer_email: string | null
          customer_name: string
          customer_notes: string | null
          customer_phone: string | null
          enabled: boolean
          establishment_id: string
          id: string
          points: number
          public_token: string
          tier: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          customer_birth_date?: string | null
          customer_cpf?: string | null
          customer_email?: string | null
          customer_name: string
          customer_notes?: string | null
          customer_phone?: string | null
          enabled?: boolean
          establishment_id: string
          id?: string
          points?: number
          public_token?: string
          tier?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          customer_birth_date?: string | null
          customer_cpf?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_notes?: string | null
          customer_phone?: string | null
          enabled?: boolean
          establishment_id?: string
          id?: string
          points?: number
          public_token?: string
          tier?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wallet_cards_establishment_id_fkey"
            columns: ["establishment_id"]
            isOneToOne: false
            referencedRelation: "establishments"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      app_role: "SUPER_ADMIN" | "ESTABLISHMENT"
      point_tx_type: "EARN" | "REDEEM" | "ADJUST"
      qr_code_type: "STORE" | "CUSTOMER"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["SUPER_ADMIN", "ESTABLISHMENT"],
      point_tx_type: ["EARN", "REDEEM", "ADJUST"],
      qr_code_type: ["STORE", "CUSTOMER"],
    },
  },
} as const
