// Código del ticket de ejemplo, ej. res-1 -> ROT-20260420-001
export const ticketCode = (bookingId: string) => `ROT-20260420-${bookingId.replace(/\D/g, "").padStart(3, "0")}`;
