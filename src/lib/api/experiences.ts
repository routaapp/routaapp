/**
 * API de experiencias — funciones server-side para Supabase
 * Usar en Server Components y Route Handlers (nunca en el browser).
 */

import { createClient } from "@/lib/supabase/server";
import type { ExperienceCategory, ExperienceWithProvider } from "@/types/database";

export interface ExperienceFilters {
  search?: string;
  category?: ExperienceCategory | "todos";
  minPrice?: number;
  maxPrice?: number;
  /** "lt3" | "3a8" | "full" | "multi" */
  durations?: string[];
  minRating?: number;
  sort?: "popular" | "price_asc" | "price_desc" | "rating" | "newest";
  page?: number;
  pageSize?: number;
}

const PAGE_SIZE = 12;

export async function getExperiences(filters: ExperienceFilters = {}): Promise<{
  data: ExperienceWithProvider[];
  count: number;
  page: number;
  pageSize: number;
  totalPages: number;
}> {
  const supabase = await createClient();
  const page = filters.page ?? 1;
  const pageSize = filters.pageSize ?? PAGE_SIZE;
  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;

  let query = supabase
    .from("experiences")
    .select(
      `*, providers!inner(id, business_name, avg_rating, total_reviews, is_verified)`,
      { count: "exact" }
    )
    .eq("is_active", true);

  // Filtro: categoría
  if (filters.category && filters.category !== "todos") {
    query = query.eq("category", filters.category);
  }

  // Filtro: búsqueda por texto
  if (filters.search?.trim()) {
    query = query.ilike("title", `%${filters.search.trim()}%`);
  }

  // Filtro: precio mínimo
  if (filters.minPrice != null && filters.minPrice > 0) {
    query = query.gte("base_price", filters.minPrice);
  }

  // Filtro: precio máximo
  if (filters.maxPrice != null && filters.maxPrice > 0) {
    query = query.lte("base_price", filters.maxPrice);
  }

  // Filtro: duración
  if (filters.durations && filters.durations.length > 0) {
    const conditions: string[] = [];
    for (const d of filters.durations) {
      if (d === "lt3")  conditions.push("duration_hours.lt.3");
      if (d === "3a8")  conditions.push("duration_hours.gte.3,duration_hours.lte.8");
      if (d === "full") conditions.push("duration_hours.gt.8,duration_hours.lte.24");
      if (d === "multi") conditions.push("duration_hours.gt.24");
    }
    if (conditions.length > 0) {
      query = query.or(conditions.join(","));
    }
  }

  // Orden
  switch (filters.sort) {
    case "price_asc":
      query = query.order("base_price", { ascending: true });
      break;
    case "price_desc":
      query = query.order("base_price", { ascending: false });
      break;
    case "rating":
      // Rating está en providers, ordenamos por popularidad como proxy
      query = query.order("times_activated", { ascending: false });
      break;
    case "newest":
      query = query.order("created_at", { ascending: false });
      break;
    case "popular":
    default:
      query = query.order("times_activated", { ascending: false });
      break;
  }

  // Paginación
  query = query.range(from, to);

  const { data, error, count } = await query;

  if (error) {
    console.error("[getExperiences] Supabase error:", error.message);
    return { data: [], count: 0, page, pageSize, totalPages: 0 };
  }

  // Filtro de rating mínimo (post-query porque avg_rating está en providers)
  let filtered = (data ?? []) as ExperienceWithProvider[];
  if (filters.minRating != null && filters.minRating > 0) {
    filtered = filtered.filter(
      (e) => (e.providers?.avg_rating ?? 0) >= filters.minRating!
    );
  }

  const total = count ?? 0;
  const totalPages = Math.ceil(total / pageSize);

  return { data: filtered, count: total, page, pageSize, totalPages };
}

export async function getExperienceById(id: string): Promise<ExperienceWithProvider | null> {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("experiences")
    .select(`*, providers!inner(id, business_name, avg_rating, total_reviews, is_verified, description, phone, whatsapp, country, city)`)
    .eq("id", id)
    .eq("is_active", true)
    .single();

  if (error) {
    console.error("[getExperienceById] Supabase error:", error.message);
    return null;
  }

  return data as ExperienceWithProvider;
}
