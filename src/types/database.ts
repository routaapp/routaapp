/**
 * Tipos de la base de datos Routa
 * Generados manualmente segun supabase/schema.sql (v2)
 *
 * Para regenerar automaticamente con Supabase CLI:
 *   npx supabase gen types typescript --project-id lcmpmzlsjaaekdtnmqhd > src/types/database.ts
 */

export type Database = {
  public: {
    Tables: {

      providers: {
        Row: {
          id: string;
          created_at: string;
          user_id: string;
          business_name: string;
          description: string;
          phone: string;
          whatsapp: string | null;
          country: string;
          city: string;
          stripe_account_id: string | null;
          is_verified: boolean;
          is_active: boolean;
          avg_rating: number | null;
          total_reviews: number;
        };
        Insert: {
          id?: string;
          created_at?: string;
          user_id: string;
          business_name: string;
          description?: string;
          phone?: string;
          whatsapp?: string | null;
          country?: string;
          city?: string;
          stripe_account_id?: string | null;
          is_verified?: boolean;
          is_active?: boolean;
          avg_rating?: number | null;
          total_reviews?: number;
        };
        Update: {
          id?: string;
          created_at?: string;
          user_id?: string;
          business_name?: string;
          description?: string;
          phone?: string;
          whatsapp?: string | null;
          country?: string;
          city?: string;
          stripe_account_id?: string | null;
          is_verified?: boolean;
          is_active?: boolean;
          avg_rating?: number | null;
          total_reviews?: number;
        };
        Relationships: [];
      };

      experiences: {
        Row: {
          id: string;
          created_at: string;
          provider_id: string;
          title: string;
          description: string;
          base_price: number;
          duration_hours: number;
          max_capacity: number;
          location: string;
          country: string;
          category: ExperienceCategory;
          images: string[];
          is_active: boolean;
          times_activated: number;
        };
        Insert: {
          id?: string;
          created_at?: string;
          provider_id: string;
          title: string;
          description?: string;
          base_price: number;
          duration_hours?: number;
          max_capacity?: number;
          location?: string;
          country?: string;
          category?: ExperienceCategory;
          images?: string[];
          is_active?: boolean;
          times_activated?: number;
        };
        Update: {
          id?: string;
          created_at?: string;
          provider_id?: string;
          title?: string;
          description?: string;
          base_price?: number;
          duration_hours?: number;
          max_capacity?: number;
          location?: string;
          country?: string;
          category?: ExperienceCategory;
          images?: string[];
          is_active?: boolean;
          times_activated?: number;
        };
        Relationships: [
          {
            foreignKeyName: "experiences_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "providers";
            referencedColumns: ["id"];
          }
        ];
      };

      departures: {
        Row: {
          id: string;
          created_at: string;
          experience_id: string;
          provider_id: string;
          departure_date: string;
          departure_time: string | null;
          price_override: number | null;
          capacity: number | null;
          spots_taken: number;
          status: DepartureStatus;
          notes: string | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          experience_id: string;
          provider_id: string;
          departure_date: string;
          departure_time?: string | null;
          price_override?: number | null;
          capacity?: number | null;
          spots_taken?: number;
          status?: DepartureStatus;
          notes?: string | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          experience_id?: string;
          provider_id?: string;
          departure_date?: string;
          departure_time?: string | null;
          price_override?: number | null;
          capacity?: number | null;
          spots_taken?: number;
          status?: DepartureStatus;
          notes?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "departures_experience_id_fkey";
            columns: ["experience_id"];
            isOneToOne: false;
            referencedRelation: "experiences";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "departures_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "providers";
            referencedColumns: ["id"];
          }
        ];
      };

      bookings: {
        Row: {
          id: string;
          created_at: string;
          departure_id: string;
          experience_id: string;
          provider_id: string;
          traveler_id: string;
          participants: number;
          total_amount: number;
          platform_fee: number;
          provider_amount: number;
          status: BookingStatus;
          stripe_payment_intent_id: string | null;
          notes: string | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          departure_id: string;
          experience_id: string;
          provider_id: string;
          traveler_id: string;
          participants: number;
          total_amount: number;
          platform_fee?: number;
          provider_amount?: number;
          status?: BookingStatus;
          stripe_payment_intent_id?: string | null;
          notes?: string | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          departure_id?: string;
          experience_id?: string;
          provider_id?: string;
          traveler_id?: string;
          participants?: number;
          total_amount?: number;
          platform_fee?: number;
          provider_amount?: number;
          status?: BookingStatus;
          stripe_payment_intent_id?: string | null;
          notes?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "bookings_departure_id_fkey";
            columns: ["departure_id"];
            isOneToOne: false;
            referencedRelation: "departures";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_experience_id_fkey";
            columns: ["experience_id"];
            isOneToOne: false;
            referencedRelation: "experiences";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "bookings_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "providers";
            referencedColumns: ["id"];
          }
        ];
      };

      reviews: {
        Row: {
          id: string;
          created_at: string;
          booking_id: string;
          experience_id: string;
          provider_id: string;
          traveler_id: string;
          rating: number;
          comment: string | null;
        };
        Insert: {
          id?: string;
          created_at?: string;
          booking_id: string;
          experience_id: string;
          provider_id: string;
          traveler_id: string;
          rating: number;
          comment?: string | null;
        };
        Update: {
          id?: string;
          created_at?: string;
          booking_id?: string;
          experience_id?: string;
          provider_id?: string;
          traveler_id?: string;
          rating?: number;
          comment?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "reviews_experience_id_fkey";
            columns: ["experience_id"];
            isOneToOne: false;
            referencedRelation: "experiences";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "reviews_provider_id_fkey";
            columns: ["provider_id"];
            isOneToOne: false;
            referencedRelation: "providers";
            referencedColumns: ["id"];
          }
        ];
      };

      user_wishlists: {
        Row: {
          id: string;
          created_at: string;
          user_id: string;
          experience_id: string;
        };
        Insert: {
          id?: string;
          created_at?: string;
          user_id: string;
          experience_id: string;
        };
        Update: {
          id?: string;
          created_at?: string;
          user_id?: string;
          experience_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "user_wishlists_experience_id_fkey";
            columns: ["experience_id"];
            isOneToOne: false;
            referencedRelation: "experiences";
            referencedColumns: ["id"];
          }
        ];
      };
    };

    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
};

// --- Tipos auxiliares ---

export type ExperienceCategory =
  | "aventura"
  | "cultural"
  | "gastronomia"
  | "naturaleza"
  | "playa"
  | "ciudad"
  | "noche"
  | "otro";

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "refunded";

export type DepartureStatus =
  | "active"
  | "cancelled"
  | "full"
  | "completed";

// --- Row helpers ---

export type Provider     = Database["public"]["Tables"]["providers"]["Row"];
export type Experience   = Database["public"]["Tables"]["experiences"]["Row"];
export type Departure    = Database["public"]["Tables"]["departures"]["Row"];
export type Booking      = Database["public"]["Tables"]["bookings"]["Row"];
export type Review       = Database["public"]["Tables"]["reviews"]["Row"];
export type UserWishlist = Database["public"]["Tables"]["user_wishlists"]["Row"];

/** Experience con datos del proveedor incluidos (JOIN) */
export type ExperienceWithProvider = Experience & {
  providers: Pick<Provider, "id" | "business_name" | "avg_rating" | "total_reviews" | "is_verified">;
};
