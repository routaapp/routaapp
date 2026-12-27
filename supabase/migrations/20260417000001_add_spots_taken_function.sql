-- ─────────────────────────────────────────────────────────────────────────────
-- Migration: 20260417000001_add_spots_taken_function
-- Agrega función RPC para incrementar spots_taken de forma atómica
-- (usada por el webhook de Stripe al confirmar una reserva)
-- ─────────────────────────────────────────────────────────────────────────────

create or replace function public.increment_spots_taken(
  p_departure_id uuid,
  p_count        int default 1
)
returns void
language plpgsql
security definer
as $$
begin
  update public.departures
  set
    spots_taken = spots_taken + p_count,
    status = case
               when (capacity is not null and spots_taken + p_count >= capacity) then 'full'
               else status
             end
  where id = p_departure_id;
end;
$$;
