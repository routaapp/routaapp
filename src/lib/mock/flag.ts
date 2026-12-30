// Simulación para revisar el diseño: solo en desarrollo. Para usar Supabase real: NEXT_PUBLIC_USE_SUPABASE=1
export const MOCK = process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_USE_SUPABASE !== "1";
export const MOCK_COOKIE = "routa_mock";
