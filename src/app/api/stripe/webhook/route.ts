/**
 * POST /api/stripe/webhook
 * ─────────────────────────────────────────────────────────────────────────────
 * Recibe eventos de Stripe y actualiza el estado de las reservas.
 *
 * Eventos manejados:
 *   payment_intent.succeeded   → booking: pending → confirmed
 *   payment_intent.canceled    → booking: pending → cancelled
 *   charge.dispute.created     → (log para revisión manual)
 *
 * Test mode:
 *   stripe listen --forward-to localhost:3000/api/stripe/webhook
 *   (requiere Stripe CLI instalado)
 */

import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient as createAdminClient } from "@supabase/supabase-js";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-03-25.dahlia",
});

// Cliente admin para operaciones del webhook (bypasa RLS)
function getAdminClient() {
  return createAdminClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );
}

export async function POST(req: NextRequest) {
  const body      = await req.text();
  const signature = req.headers.get("stripe-signature")!;

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("[webhook] Firma inválida:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const supabase = getAdminClient();

  switch (event.type) {

    // ── Pago exitoso ─────────────────────────────────────────────────────────
    case "payment_intent.succeeded": {
      const pi = event.data.object as Stripe.PaymentIntent;
      const { departure_id, traveler_id, participants, platform_fee, provider_amount } = pi.metadata;

      if (!departure_id || !traveler_id) {
        console.warn("[webhook] payment_intent sin metadata completa:", pi.id);
        break;
      }

      // Obtener datos de la departure para denormalizar
      const { data: dep } = await (supabase as any)
        .from("departures")
        .select("experience_id, provider_id, price_override, experiences(base_price)")
        .eq("id", departure_id)
        .single();

      if (!dep) {
        console.error("[webhook] Departure no encontrada:", departure_id);
        break;
      }

      const totalAmount = pi.amount / 100;
      const numParticipants = parseInt(participants ?? "1", 10);

      // Crear la reserva confirmada
      const { data: booking, error: bookingErr } = await (supabase as any)
        .from("bookings")
        .insert({
          departure_id,
          experience_id:            dep.experience_id,
          provider_id:              dep.provider_id,
          traveler_id,
          participants:             numParticipants,
          total_amount:             totalAmount,
          platform_fee:             parseFloat(platform_fee ?? "0"),
          provider_amount:          parseFloat(provider_amount ?? "0"),
          status:                   "confirmed",
          stripe_payment_intent_id: pi.id,
        })
        .select()
        .single();

      if (bookingErr) {
        console.error("[webhook] Error creando booking:", bookingErr.message);
        break;
      }

      // Actualizar spots_taken en la departure
      await supabase.rpc("increment_spots_taken" as never, {
        p_departure_id: departure_id,
        p_count: numParticipants,
      } as never);

      console.log(`[webhook] ✅ Booking confirmado: ${booking?.id}`);
      break;
    }

    // ── Pago cancelado ───────────────────────────────────────────────────────
    case "payment_intent.canceled": {
      const pi = event.data.object as Stripe.PaymentIntent;

      await (supabase as any)
        .from("bookings")
        .update({ status: "cancelled" })
        .eq("stripe_payment_intent_id", pi.id);

      console.log(`[webhook] ❌ PaymentIntent cancelado: ${pi.id}`);
      break;
    }

    // ── Disputa ──────────────────────────────────────────────────────────────
    case "charge.dispute.created": {
      const dispute = event.data.object as Stripe.Dispute;
      console.warn(`[webhook] ⚠️  Disputa abierta: ${dispute.id} — charge: ${dispute.charge}`);
      // TODO: notificar al equipo por email / Slack
      break;
    }

    default:
      // Ignorar otros eventos
      break;
  }

  return NextResponse.json({ received: true });
}
