-- ─────────────────────────────────────────────────────────────────────────────
-- ROUTA — Seed de datos de prueba
-- Ejecutar DESPUÉS de schema.sql en: Supabase Dashboard → SQL Editor
--
-- IMPORTANTE: Los usuarios root se crean por separado con el script
--             scripts/create-test-users.ts (requiere SUPABASE_SERVICE_ROLE_KEY)
--
-- Este seed asume que ya existen estos dos usuarios en auth.users:
--   turista@routa.test   → UUID en variable :turista_id
--   proveedor@routa.test → UUID en variable :proveedor_id
--
-- Cómo obtener los UUIDs:
--   Supabase Dashboard → Authentication → Users → copiar el ID del usuario
--   Luego reemplazar los UUIDs a mano en este archivo o usar el script TS.
-- ─────────────────────────────────────────────────────────────────────────────

-- ─── AJUSTAR ESTOS UUIDs ANTES DE EJECUTAR ───────────────────────────────────
-- (Se actualizan automáticamente cuando corres scripts/create-test-users.ts)
DO $$
DECLARE
  v_turista_id   uuid := '0bd9a786-cca7-4c4e-a0e4-be24d7b78aa0';  -- REEMPLAZAR
  v_proveedor_id uuid := '6a373ff4-422e-4bbc-801d-528560cb6a23';  -- REEMPLAZAR
  v_provider_id  uuid;
  v_exp1_id      uuid;
  v_exp2_id      uuid;
  v_exp3_id      uuid;
BEGIN

  -- ─── PROVEEDOR ─────────────────────────────────────────────────────────────
  INSERT INTO public.providers (user_id, business_name, description, phone, whatsapp, country, city, is_verified, is_active)
  VALUES (
    v_proveedor_id,
    'Routa Demo Tours',
    'Agencia de pruebas oficial de Routa. Ofrecemos las mejores experiencias turísticas de República Dominicana.',
    '+1-809-555-0100',
    '+1-809-555-0100',
    'DO',
    'Santo Domingo',
    true,
    true
  )
  ON CONFLICT (user_id) DO UPDATE SET business_name = EXCLUDED.business_name
  RETURNING id INTO v_provider_id;

  -- ─── EXPERIENCIAS ──────────────────────────────────────────────────────────

  -- Experiencia 1: Los Haitises
  INSERT INTO public.experiences (provider_id, title, description, base_price, duration_hours, max_capacity, location, country, category, is_active)
  VALUES (
    v_provider_id,
    'Excursión a Los Haitises',
    'Navega por los canales de manglar del Parque Nacional Los Haitises, explora cuevas con pinturas taínas y observa aves exóticas. Una de las excursiones más impresionantes del Caribe.',
    65.00, 8, 15, 'Samaná, RD', 'DO', 'naturaleza', true
  ) RETURNING id INTO v_exp1_id;

  -- Departure para exp1
  INSERT INTO public.departures (experience_id, provider_id, departure_date, departure_time, capacity, status)
  VALUES
    (v_exp1_id, v_provider_id, CURRENT_DATE + 3,  '07:00', 12, 'active'),
    (v_exp1_id, v_provider_id, CURRENT_DATE + 7,  '07:00', 15, 'active'),
    (v_exp1_id, v_provider_id, CURRENT_DATE + 14, '07:00', 15, 'active');

  -- Experiencia 2: Surf en Cabarete
  INSERT INTO public.experiences (provider_id, title, description, base_price, duration_hours, max_capacity, location, country, category, is_active)
  VALUES (
    v_provider_id,
    'Surf en Cabarete',
    'Clases de surf para todos los niveles en la playa de Cabarete, conocida como la capital del kite y el windsurf del Caribe. Instructores certificados internacionalmente.',
    80.00, 4, 8, 'Cabarete, RD', 'DO', 'aventura', true
  ) RETURNING id INTO v_exp2_id;

  -- Departure para exp2
  INSERT INTO public.departures (experience_id, provider_id, departure_date, departure_time, capacity, status)
  VALUES
    (v_exp2_id, v_provider_id, CURRENT_DATE + 1,  '09:00', 6,  'active'),
    (v_exp2_id, v_provider_id, CURRENT_DATE + 2,  '09:00', 8,  'active'),
    (v_exp2_id, v_provider_id, CURRENT_DATE + 5,  '14:00', 8,  'active');

  -- Experiencia 3: Tour gastronómico
  INSERT INTO public.experiences (provider_id, title, description, base_price, duration_hours, max_capacity, location, country, category, is_active)
  VALUES (
    v_provider_id,
    'Tour gastronómico Zona Colonial',
    'Descubre los sabores auténticos de la gastronomía dominicana en un recorrido por los mejores restaurantes y mercados de la Zona Colonial. Incluye degustaciones y bebidas.',
    45.00, 3, 10, 'Santo Domingo, RD', 'DO', 'gastronomia', true
  ) RETURNING id INTO v_exp3_id;

  -- Departure para exp3
  INSERT INTO public.departures (experience_id, provider_id, departure_date, departure_time, capacity, status)
  VALUES
    (v_exp3_id, v_provider_id, CURRENT_DATE + 1,  '18:00', 10, 'active'),
    (v_exp3_id, v_provider_id, CURRENT_DATE + 3,  '18:00', 10, 'active'),
    (v_exp3_id, v_provider_id, CURRENT_DATE + 8,  '18:00', 10, 'active');

  -- ─── WISHLIST del turista ───────────────────────────────────────────────────
  INSERT INTO public.user_wishlists (user_id, experience_id)
  VALUES
    (v_turista_id, v_exp1_id),
    (v_turista_id, v_exp3_id)
  ON CONFLICT (user_id, experience_id) DO NOTHING;

  RAISE NOTICE 'Seed completado. Provider ID: %', v_provider_id;
  RAISE NOTICE 'Exp 1 (Haitises): %', v_exp1_id;
  RAISE NOTICE 'Exp 2 (Surf): %', v_exp2_id;
  RAISE NOTICE 'Exp 3 (Gastro): %', v_exp3_id;

END $$;
