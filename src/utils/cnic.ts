export function normalizeCnic(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 13);
}

export function formatCnic(raw: string): string {
  const digits = normalizeCnic(raw);
  if (digits.length <= 5) return digits;
  if (digits.length <= 12) return `${digits.slice(0, 5)}-${digits.slice(5)}`;
  return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12)}`;
}

export function isValidCnic(raw: string): boolean {
  return /^\d{13}$/.test(normalizeCnic(raw));
}
