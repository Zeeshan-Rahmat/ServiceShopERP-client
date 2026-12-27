export function normalizePhone(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 11);
}

export function formatPhone(raw: string): string {
  const digits = normalizePhone(raw);
  if (digits.length <= 4) return digits;
  return `${digits.slice(0, 4)}-${digits.slice(4)}`;
}

export function isValidPhone(raw: string): boolean {
  return /^\d{11}$/.test(normalizePhone(raw));
}
