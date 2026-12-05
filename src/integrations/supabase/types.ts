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
    PostgrestVersion: "14.18"
  }
  public: {
    Tables: {
      customer_addresses: {
        Row: {
          area: string
          city: string
          created_at: string
          full_name: string
          house: string
          id: string
          label: string
          landmark: string
          latitude: number | null
          longitude: number | null
          phone: string
          pin: string
          state: string
          street: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          area: string
          city: string
          created_at?: string
          full_name: string
          house: string
          id?: string
          label: string
          landmark?: string
          latitude?: number | null
          longitude?: number | null
          phone: string
          pin: string
          state: string
          street: string
          user_id: string
        }
        Update: {
          area?: string
          city?: string
          created_at?: string
          full_name?: string
          house?: string
          id?: string
          label?: string
          landmark?: string
          latitude?: number | null
          longitude?: number | null
          phone?: string
          pin?: string
          state?: string
          street?: string
          user_id?: string
        }
        Relationships: []
      }
      customer_login_requests: {
        Row: {
          auth_code: string | null
          browser_hash: string
          code_verifier: string
          created_at: string
          email: string
          expires_at: string
          id: string
          status: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          auth_code?: string | null
          browser_hash: string
          code_verifier: string
          created_at?: string
          email: string
          expires_at?: string
          id?: string
          status?: string
          verified_at?: string | null
        }
        Update: {
          auth_code?: string | null
          browser_hash?: string
          code_verifier?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
          status?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: string
          line_total: number
          order_id: string
          product_name: string
          quantity: number
          size: string | null
          toppings: NonNullable<Json>
          toppings_price: number
          unit_price: number
        }
        ComputedFields: never
        Insert: {
          id?: string
          line_total: number
          order_id: string
          product_name: string
          quantity: number
          size?: string | null
          toppings?: NonNullable<Json>
          toppings_price?: number
          unit_price: number
        }
        Update: {
          id?: string
          line_total?: number
          order_id?: string
          product_name?: string
          quantity?: number
          size?: string | null
          toppings?: NonNullable<Json>
          toppings_price?: number
          unit_price?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          address_snapshot: Json | null
          created_at: string
          customer_id: string | null
          customer_name: string
          customer_phone: string
          delivery_address: string | null
          delivery_charge: number
          delivery_distance_km: number | null
          fulfillment: string
          id: string
          notes: string | null
          order_number: string
          payment_method: string
          payment_status: string
          status: string
          subtotal: number
          total: number
        }
        ComputedFields: never
        Insert: {
          address_snapshot?: Json | null
          created_at?: string
          customer_id?: string | null
          customer_name: string
          customer_phone: string
          delivery_address?: string | null
          delivery_charge?: number
          delivery_distance_km?: number | null
          fulfillment: string
          id?: string
          notes?: string | null
          order_number: string
          payment_method: string
          payment_status?: string
          status?: string
          subtotal: number
          total: number
        }
        Update: {
          address_snapshot?: Json | null
          created_at?: string
          customer_id?: string | null
          customer_name?: string
          customer_phone?: string
          delivery_address?: string | null
          delivery_charge?: number
          delivery_distance_km?: number | null
          fulfillment?: string
          id?: string
          notes?: string | null
          order_number?: string
          payment_method?: string
          payment_status?: string
          status?: string
          subtotal?: number
          total?: number
        }
        Relationships: []
      }
      products: {
        Row: {
          available: boolean
          category: string
          created_at: string
          id: string
          is_topping: boolean
          name: string
          price: number | null
          price_full: number | null
          price_mini: number | null
          sort_order: number
        }
        ComputedFields: never
        Insert: {
          available?: boolean
          category: string
          created_at?: string
          id?: string
          is_topping?: boolean
          name: string
          price?: number | null
          price_full?: number | null
          price_mini?: number | null
          sort_order?: number
        }
        Update: {
          available?: boolean
          category?: string
          created_at?: string
          id?: string
          is_topping?: boolean
          name?: string
          price?: number | null
          price_full?: number | null
          price_mini?: number | null
          sort_order?: number
        }
        Relationships: []
      }
      profiles: {
        Row: {
          default_address_id: string | null
          full_name: string
          phone: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          default_address_id?: string | null
          full_name?: string
          phone?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          default_address_id?: string | null
          full_name?: string
          phone?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "profiles_default_address_owner"
            columns: ["user_id", "default_address_id"]
            isOneToOne: false
            referencedRelation: "customer_addresses"
            referencedColumns: ["user_id", "id"]
          },
        ]
      }
      settings: {
        Row: {
          contact_phone: string
          contact_whatsapp: string
          delivery_charge: number
          delivery_enabled: boolean
          id: number
          instagram: string
          shop_latitude: number | null
          shop_longitude: number | null
          stall_address: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          contact_phone?: string
          contact_whatsapp?: string
          delivery_charge?: number
          delivery_enabled?: boolean
          id?: number
          instagram?: string
          shop_latitude?: number | null
          shop_longitude?: number | null
          stall_address?: string
          updated_at?: string
        }
        Update: {
          contact_phone?: string
          contact_whatsapp?: string
          delivery_charge?: number
          delivery_enabled?: boolean
          id?: number
          instagram?: string
          shop_latitude?: number | null
          shop_longitude?: number | null
          stall_address?: string
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      delivery_charge_for_km: { Args: { distance: number }; Returns: number }
      delivery_distance_km: {
        Args: { lat1: number; lat2: number; lon1: number; lon2: number }
        Returns: number
      }
      get_public_shop_settings: {
        Args: Record<PropertyKey, never>
        Returns: {
          contact_phone: string
          contact_whatsapp: string
          delivery_enabled: boolean
          instagram: string
          shop_latitude: number
          shop_longitude: number
          stall_address: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      place_customer_order: {
        Args: {
          _address_id: string
          _fulfillment: string
          _items: Json
          _name: string
          _notes: string
          _payment: string
          _phone: string
        }
        Returns: string
      }
      place_order:
        | {
            Args: {
              _address: string
              _fulfillment: string
              _items: Json
              _name: string
              _notes: string
              _payment: string
              _phone: string
            }
            Returns: string
          }
        | {
            Args: {
              _address: string
              _address_id: string
              _fulfillment: string
              _items: Json
              _name: string
              _notes: string
              _payment: string
              _phone: string
            }
            Returns: string
          }
    }
    Enums: {
      app_role: "admin"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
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
      app_role: ["admin"],
    },
  },
} as const
