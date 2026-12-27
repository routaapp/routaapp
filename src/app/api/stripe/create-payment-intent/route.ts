/**
 * POST /api/stripe/create-payment-intent
 * ─────────────────────────────────────────────────────────────────────────────
 * Crea un PaymentIntent de Stripe para una reserva.
 * En test mode: usar tarjetas de prueba (ver STRIPE_TEST_MODE.md)
 *
 * Body:
 *   { departureId: string, participants: number }
 *
 * Response:
 *   { clientSecret: string, paymentIntentId: string }
 */

import { NextRequest, NextResponse } from "next/server";
import Stripe from "stripe";
import { createClient } from "@/lib/supabase/server";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: "2026-03-25.dahlia",
});

// Comisión de la plataforma: 15%
const PLATFORM_FEE_PCT = 0.15;

export async function POST(req: NextRequest) {
  try {
    const { departureId, participants } = await req.json();

    if (!departureId || !participants || participants < 1) {
      return NextResponse.json({ error: "Parámetros inválidos" }, { status: 400 });
    }

    // Verificar autenticación
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
      return NextResponse.json({ error: "No autenticado" }, { status: 401 });
    }

    // Obtener la salida con su experiencia y proveedor
    const { data: departure, error: depError } = await (supabase as any)
      .from("departures")
      .select(`
        *,
        experiences!inner(id, title, base_price, max_capacity),
        providers!inner(id, stripe_account_id, business_name)
      `)
      .eq("id", departureId)
      .eq("status", "active")
      .single();

    if (depError || !departure) {
      return NextResponse.json({ error: "Salida no encontrada o no disponible" }, { status: 404 });
    }

    // Calcular cupos disponibles
    const capacity = departure.capacity ?? (departure as { experiences: { max_capacity: number } }).experiences.max_capacity;
    const available = capacity - departure.spots_taken;
    if (available < participants) {
      return NextResponse.json({ error: `Solo quedan ${available} cupos disponibles` }, { status: 400 });
    }

    // Calcular precio
    const exp = (departure as { experiences: { base_price: number; title: string } }).experiences;
    const pricePerPerson = departure.price_override ?? exp.base_price;
    const totalAmount = pricePerPerson * participants;
    const platformFee = Math.round(totalAmount * PLATFORM_FEE_PCT * 100) / 100;
    const providerAmount = totalAmount - platformFee;

    // Crear PaymentIntent
    // En test mode con STRIPE_SECRET_KEY=sk_test_... todo es simulado
    const paymentIntentParams: Stripe.PaymentIntentCreateParams = {
      amount: Math.round(totalAmount * 100), // Stripe usa centavos
      currency: "usd",
      metadata: {
        departure_id:   departureId,
        experience_id:  exp.title,
        traveler_id:    user.id,
        participants:   String(participants),
        platform_fee:   String(platformFee),
        provider_amount: String(providerAmount),
      },
      description: `Routa: ${exp.title} × ${participants} persona${participants > 1 ? "s" : ""}`,
    };

    // Si el proveedor tiene Stripe Connect, usar transferencia automática
    const provider = (departure as { providers: { stripe_account_id: string | null; id: string } }).providers;
    if (provider.stripe_account_id) {
      paymentIntentParams.transfer_data = {
        destination: provider.stripe_account_id,
        amount: Math.round(providerAmount * 100),
      };
    }

    const paymentIntent = await stripe.paymentIntents.create(paymentIntentParams);

    return NextResponse.json({
      clientSecret:    paymentIntent.client_secret,
      paymentIntentId: paymentIntent.id,
      totalAmount,
      platformFee,
      providerAmount,
    });
  } catch (err) {
    console.error("[create-payment-intent] Error:", err);
    const message = err instanceof Error ? err.message : "Error interno";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
