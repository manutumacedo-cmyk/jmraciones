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
      attribute_values: {
        Row: {
          attribute_id: number
          id: number
          slug: string
          value: string
        }
        Insert: {
          attribute_id: number
          id?: number
          slug: string
          value: string
        }
        Update: {
          attribute_id?: number
          id?: number
          slug?: string
          value?: string
        }
        Relationships: [
          {
            foreignKeyName: "attribute_values_attribute_id_fkey"
            columns: ["attribute_id"]
            isOneToOne: false
            referencedRelation: "attributes"
            referencedColumns: ["id"]
          },
        ]
      }
      attributes: {
        Row: {
          created_at: string | null
          id: number
          key: string
          label: string
          type: string
        }
        Insert: {
          created_at?: string | null
          id?: number
          key: string
          label: string
          type?: string
        }
        Update: {
          created_at?: string | null
          id?: number
          key?: string
          label?: string
          type?: string
        }
        Relationships: []
      }
      banners: {
        Row: {
          created_at: string
          id: number
          image_url: string
          is_active: boolean
          link_url: string | null
          media_type: string
          placement: string
          sort_order: number
          subtitle: string | null
          title: string | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          id?: number
          image_url: string
          is_active?: boolean
          link_url?: string | null
          media_type?: string
          placement?: string
          sort_order?: number
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: number
          image_url?: string
          is_active?: boolean
          link_url?: string | null
          media_type?: string
          placement?: string
          sort_order?: number
          subtitle?: string | null
          title?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      brands: {
        Row: {
          created_at: string | null
          id: number
          logo_url: string | null
          name: string
          slug: string
        }
        Insert: {
          created_at?: string | null
          id?: number
          logo_url?: string | null
          name: string
          slug: string
        }
        Update: {
          created_at?: string | null
          id?: number
          logo_url?: string | null
          name?: string
          slug?: string
        }
        Relationships: []
      }
      carts: {
        Row: {
          created_at: string | null
          id: string
          items: Json | null
          session_id: string | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          items?: Json | null
          session_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          items?: Json | null
          session_id?: string | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "carts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      categories: {
        Row: {
          created_at: string | null
          description: string | null
          id: number
          image_url: string | null
          name: string
          slug: string
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          id?: number
          image_url?: string | null
          name: string
          slug: string
        }
        Update: {
          created_at?: string | null
          description?: string | null
          id?: number
          image_url?: string | null
          name?: string
          slug?: string
        }
        Relationships: []
      }
      discounts: {
        Row: {
          code: string
          created_at: string | null
          fixed_amount: number | null
          id: number
          is_active: boolean | null
          max_uses: number | null
          percentage: number | null
          type: string | null
          used_count: number | null
          valid_from: string | null
          valid_until: string | null
        }
        Insert: {
          code: string
          created_at?: string | null
          fixed_amount?: number | null
          id?: number
          is_active?: boolean | null
          max_uses?: number | null
          percentage?: number | null
          type?: string | null
          used_count?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Update: {
          code?: string
          created_at?: string | null
          fixed_amount?: number | null
          id?: number
          is_active?: boolean | null
          max_uses?: number | null
          percentage?: number | null
          type?: string | null
          used_count?: number | null
          valid_from?: string | null
          valid_until?: string | null
        }
        Relationships: []
      }
      order_items: {
        Row: {
          id: number
          order_id: number
          quantity: number
          total: number
          unit_price: number
          variant_id: number
        }
        Insert: {
          id?: number
          order_id: number
          quantity: number
          total: number
          unit_price: number
          variant_id: number
        }
        Update: {
          id?: number
          order_id?: number
          quantity?: number
          total?: number
          unit_price?: number
          variant_id?: number
        }
        Relationships: [
          {
            foreignKeyName: "order_items_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_items_variant_id_fkey"
            columns: ["variant_id"]
            isOneToOne: false
            referencedRelation: "product_variants"
            referencedColumns: ["id"]
          },
        ]
      }
      order_status_history: {
        Row: {
          changed_at: string
          changed_by: string | null
          id: number
          new_status: string
          old_status: string | null
          order_id: number
          reason: string | null
        }
        Insert: {
          changed_at?: string
          changed_by?: string | null
          id?: number
          new_status: string
          old_status?: string | null
          order_id: number
          reason?: string | null
        }
        Update: {
          changed_at?: string
          changed_by?: string | null
          id?: number
          new_status?: string
          old_status?: string | null
          order_id?: number
          reason?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "order_status_history_changed_by_fkey"
            columns: ["changed_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "order_status_history_order_id_fkey"
            columns: ["order_id"]
            isOneToOne: false
            referencedRelation: "orders"
            referencedColumns: ["id"]
          },
        ]
      }
      orders: {
        Row: {
          created_at: string | null
          discount_applied: number | null
          id: number
          mp_payment_id: string | null
          order_code: string
          payment_method: string | null
          shipping_address: string | null
          shipping_address_id: number | null
          status: string | null
          subtotal: number
          total: number
          updated_at: string | null
          user_id: string | null
          whatsapp_confirmed: boolean | null
        }
        Insert: {
          created_at?: string | null
          discount_applied?: number | null
          id?: number
          mp_payment_id?: string | null
          order_code: string
          payment_method?: string | null
          shipping_address?: string | null
          shipping_address_id?: number | null
          status?: string | null
          subtotal: number
          total: number
          updated_at?: string | null
          user_id?: string | null
          whatsapp_confirmed?: boolean | null
        }
        Update: {
          created_at?: string | null
          discount_applied?: number | null
          id?: number
          mp_payment_id?: string | null
          order_code?: string
          payment_method?: string | null
          shipping_address?: string | null
          shipping_address_id?: number | null
          status?: string | null
          subtotal?: number
          total?: number
          updated_at?: string | null
          user_id?: string | null
          whatsapp_confirmed?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "orders_shipping_address_id_fkey"
            columns: ["shipping_address_id"]
            isOneToOne: false
            referencedRelation: "user_addresses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      product_variants: {
        Row: {
          attributes: Json | null
          cost_price: number | null
          created_at: string | null
          id: number
          image_url: string | null
          media_type: string
          name: string
          price: number
          product_id: number
          sku: string
          stock: number | null
          updated_at: string | null
          weight_kg: number | null
        }
        Insert: {
          attributes?: Json | null
          cost_price?: number | null
          created_at?: string | null
          id?: number
          image_url?: string | null
          media_type?: string
          name: string
          price: number
          product_id: number
          sku: string
          stock?: number | null
          updated_at?: string | null
          weight_kg?: number | null
        }
        Update: {
          attributes?: Json | null
          cost_price?: number | null
          created_at?: string | null
          id?: number
          image_url?: string | null
          media_type?: string
          name?: string
          price?: number
          product_id?: number
          sku?: string
          stock?: number | null
          updated_at?: string | null
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "product_variants_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products"
            referencedColumns: ["id"]
          },
        ]
      }
      products: {
        Row: {
          base_price: number
          brand_id: number | null
          category_id: number
          created_at: string | null
          description: string | null
          discount_percent: number | null
          id: number
          image_url: string | null
          is_active: boolean | null
          is_featured: boolean
          media_type: string
          name: string
          sku: string | null
          slug: string
          sort_order: number
          tags: string[]
          updated_at: string | null
        }
        Insert: {
          base_price: number
          brand_id?: number | null
          category_id: number
          created_at?: string | null
          description?: string | null
          discount_percent?: number | null
          id?: number
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean
          media_type?: string
          name: string
          sku?: string | null
          slug: string
          sort_order?: number
          tags?: string[]
          updated_at?: string | null
        }
        Update: {
          base_price?: number
          brand_id?: number | null
          category_id?: number
          created_at?: string | null
          description?: string | null
          discount_percent?: number | null
          id?: number
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean
          media_type?: string
          name?: string
          sku?: string | null
          slug?: string
          sort_order?: number
          tags?: string[]
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "products_brand_id_fkey"
            columns: ["brand_id"]
            isOneToOne: false
            referencedRelation: "brands"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "products_category_id_fkey"
            columns: ["category_id"]
            isOneToOne: false
            referencedRelation: "categories"
            referencedColumns: ["id"]
          },
        ]
      }
      social_connection: {
        Row: {
          connected_at: string | null
          data_access_expires_at: string | null
          id: number
          ig_user_id: string | null
          ig_username: string | null
          needs_reconnect: boolean
          page_id: string | null
          page_name: string | null
          page_token_encrypted: string | null
          run_secret: string
        }
        Insert: {
          connected_at?: string | null
          data_access_expires_at?: string | null
          id?: number
          ig_user_id?: string | null
          ig_username?: string | null
          needs_reconnect?: boolean
          page_id?: string | null
          page_name?: string | null
          page_token_encrypted?: string | null
          run_secret?: string
        }
        Update: {
          connected_at?: string | null
          data_access_expires_at?: string | null
          id?: number
          ig_user_id?: string | null
          ig_username?: string | null
          needs_reconnect?: boolean
          page_id?: string | null
          page_name?: string | null
          page_token_encrypted?: string | null
          run_secret?: string
        }
        Relationships: []
      }
      social_posts: {
        Row: {
          attempts: number
          caption: string
          container_id: string | null
          created_at: string
          error: string | null
          external_id: string | null
          id: number
          kind: string
          locked_until: string | null
          media: Json
          network: string
          permalink: string | null
          published_at: string | null
          scheduled_at: string
          status: string
          updated_at: string
        }
        Insert: {
          attempts?: number
          caption?: string
          container_id?: string | null
          created_at?: string
          error?: string | null
          external_id?: string | null
          id?: number
          kind: string
          locked_until?: string | null
          media: Json
          network: string
          permalink?: string | null
          published_at?: string | null
          scheduled_at: string
          status?: string
          updated_at?: string
        }
        Update: {
          attempts?: number
          caption?: string
          container_id?: string | null
          created_at?: string
          error?: string | null
          external_id?: string | null
          id?: number
          kind?: string
          locked_until?: string | null
          media?: Json
          network?: string
          permalink?: string | null
          published_at?: string | null
          scheduled_at?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      settings: {
        Row: {
          id: number
          key: string
          updated_at: string | null
          value: string
        }
        Insert: {
          id?: number
          key: string
          updated_at?: string | null
          value: string
        }
        Update: {
          id?: number
          key?: string
          updated_at?: string | null
          value?: string
        }
        Relationships: []
      }
      user_addresses: {
        Row: {
          address: string
          city: string
          created_at: string | null
          id: number
          is_default: boolean | null
          label: string
          phone: string | null
          postal_code: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          address: string
          city: string
          created_at?: string | null
          id?: number
          is_default?: boolean | null
          label: string
          phone?: string | null
          postal_code: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          address?: string
          city?: string
          created_at?: string | null
          id?: number
          is_default?: boolean | null
          label?: string
          phone?: string | null
          postal_code?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      users: {
        Row: {
          banco: string | null
          ci: string | null
          created_at: string | null
          email: string
          full_name: string | null
          id: string
          numero_cuenta: string | null
          phone: string | null
          role: string | null
          updated_at: string | null
        }
        Insert: {
          banco?: string | null
          ci?: string | null
          created_at?: string | null
          email: string
          full_name?: string | null
          id?: string
          numero_cuenta?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string | null
        }
        Update: {
          banco?: string | null
          ci?: string | null
          created_at?: string | null
          email?: string
          full_name?: string | null
          id?: string
          numero_cuenta?: string | null
          phone?: string | null
          role?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      claim_social_posts: {
        Args: { max_posts?: number }
        Returns: Database["public"]["Tables"]["social_posts"]["Row"][]
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const
