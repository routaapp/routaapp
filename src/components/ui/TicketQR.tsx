// QR real: se puede escanear con cualquier cámara
import qrcode from "qrcode-generator";

export default function TicketQR({ value, code }: { value: string; code: string }) {
  const qr = qrcode(0, "M");
  qr.addData(value);
  qr.make();
  const n = qr.getModuleCount();
  let d = "";
  for (let y = 0; y < n; y++)
    for (let x = 0; x < n; x++) if (qr.isDark(y, x)) d += `M${x} ${y}h1v1h-1z`;
  return (
    <svg viewBox={`-3 -3 ${n + 6} ${n + 6}`} role="img" aria-label={`Código QR del ticket ${code}`} className="w-52 h-52 rounded-xl" shapeRendering="crispEdges">
      <rect x="-3" y="-3" width={n + 6} height={n + 6} fill="#fff" />
      <path d={d} fill="#000" />
    </svg>
  );
}
