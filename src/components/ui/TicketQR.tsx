// Dibujo de QR de ejemplo: todavía no se puede escanear
export default function TicketQR({ code }: { code: string }) {
  const seed = [...code].reduce((a, c) => a * 31 + c.charCodeAt(0), 7) >>> 0;
  const corner = (x: number, y: number) => (x < 8 || x > 12) && (y < 8 || y > 12) && !(x > 12 && y > 12);
  const cells: string[] = [];
  for (let y = 0; y < 21; y++)
    for (let x = 0; x < 21; x++)
      if (!corner(x, y) && ((seed >>> ((x * 7 + y * 13) % 31)) ^ (x * y + x)) & 1) cells.push(`M${x} ${y}h1v1h-1z`);
  return (
    <svg viewBox="-2 -2 25 25" role="img" aria-label={`Código QR del ticket ${code}`} className="w-44 h-44 rounded-xl" shapeRendering="crispEdges">
      <rect x="-2" y="-2" width="25" height="25" fill="#fff" />
      <path d={cells.join("")} fill="#000" />
      {[[0, 0], [14, 0], [0, 14]].map(([x, y]) => (
        <g key={`${x}-${y}`}>
          <rect x={x} y={y} width="7" height="7" fill="#000" />
          <rect x={x + 1} y={y + 1} width="5" height="5" fill="#fff" />
          <rect x={x + 2} y={y + 2} width="3" height="3" fill="#000" />
        </g>
      ))}
    </svg>
  );
}
