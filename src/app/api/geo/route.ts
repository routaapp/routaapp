import { NextResponse, type NextRequest } from "next/server";

// País del visitante según su IP (así una VPN cambia el resultado)
export async function GET(request: NextRequest) {
  // Vercel ya manda el país en este encabezado
  let country = request.headers.get("x-vercel-ip-country");

  // En local no existe: se consulta la IP pública de esta máquina
  if (!country && process.env.NODE_ENV === "development") {
    try {
      const res = await fetch("https://api.country.is/", { cache: "no-store", signal: AbortSignal.timeout(2500) });
      country = (await res.json()).country ?? null;
    } catch {
      // Sin respuesta: el navegador usa la zona horaria
    }
  }

  return NextResponse.json({ country }, { headers: { "Cache-Control": "no-store" } });
}
