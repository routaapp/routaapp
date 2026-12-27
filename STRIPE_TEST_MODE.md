# Stripe — Modo Test para Routa

## ¿Cómo funciona el modo test?

Stripe tiene **dos entornos completamente separados**:
- **Test** → claves `sk_test_...` / `pk_test_...` — ningún cargo real
- **Live** → claves `sk_live_...` / `pk_live_...` — dinero real

Mientras esperas la información de Stripe Connect, **puedes probar el flujo completo de pagos** usando claves de test.

---

## Paso 1 — Obtener las claves de test

1. Ir a [dashboard.stripe.com](https://dashboard.stripe.com)
2. Activar el toggle **"Test mode"** (esquina superior derecha)
3. Ir a **Developers → API keys**
4. Copiar:
   - `pk_test_XXXX` → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - `sk_test_XXXX` → `STRIPE_SECRET_KEY`

---

## Paso 2 — Configurar `.env.local`

```ini
STRIPE_SECRET_KEY=sk_test_TU_CLAVE_AQUI
NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY=pk_test_TU_CLAVE_AQUI
STRIPE_WEBHOOK_SECRET=whsec_TU_WEBHOOK_SECRET  # ver Paso 3
```

---

## Paso 3 — Webhook local (para probar eventos)

Instalar Stripe CLI:
```bash
# macOS
brew install stripe/stripe-cli/stripe

# Windows (PowerShell)
scoop install stripe

# o descargar desde: https://github.com/stripe/stripe-cli/releases
```

Autenticarse y escuchar:
```bash
stripe login
stripe listen --forward-to localhost:3000/api/stripe/webhook
```

Stripe CLI te dará un webhook secret temporal tipo `whsec_XXXX` — copiarlo en `.env.local`.

---

## Paso 4 — Tarjetas de prueba

| Tarjeta | Comportamiento |
|---------|----------------|
| `4242 4242 4242 4242` | ✅ Pago exitoso |
| `4000 0025 0000 3155` | 🔐 Requiere autenticación 3DS |
| `4000 0000 0000 9995` | ❌ Falla (fondos insuficientes) |
| `4000 0000 0000 0069` | ❌ Falla (tarjeta expirada) |
| `4000 0000 0000 0002` | ❌ Falla (tarjeta rechazada) |

- **Fecha de expiración**: cualquier fecha futura (ej. `12/34`)
- **CVC**: cualquier 3 dígitos (ej. `123`)
- **ZIP**: cualquier 5 dígitos (ej. `10001`)

---

## Paso 5 — Simular eventos manualmente

```bash
# Simular pago exitoso
stripe trigger payment_intent.succeeded

# Simular disputa
stripe trigger charge.dispute.created

# Ver todos los eventos disponibles
stripe trigger --help
```

---

## Stripe Connect (para proveedores)

Mientras no tienes Stripe Connect configurado:
- Los pagos se procesan normalmente sin split automático
- El campo `stripe_account_id` del proveedor puede quedar vacío
- El webhook funciona igual — solo omite la transferencia

Cuando estés listo para Stripe Connect:
1. Activar Stripe Connect en el dashboard
2. Crear un cuenta de Express para el proveedor test:
   ```bash
   stripe accounts create --type=express
   ```
3. Pegar el `acct_XXXX` resultante en el campo `stripe_account_id` del proveedor en Supabase

---

## Flujo completo de prueba

```
1. Turista va a /experiences
2. Elige experiencia → departure → "Reservar"
3. POST /api/stripe/create-payment-intent → obtiene clientSecret
4. Formulario de pago con @stripe/stripe-js (por implementar)
5. Ingresa tarjeta 4242 4242 4242 4242
6. Stripe confirma → dispara payment_intent.succeeded
7. Webhook crea el booking en Supabase con status "confirmed"
8. Turista ve la reserva en /profile/bookings
```

---

## Recursos

- [Stripe Test Data](https://stripe.com/docs/testing)
- [Stripe Connect Docs](https://stripe.com/docs/connect)
- [Stripe CLI](https://stripe.com/docs/stripe-cli)
