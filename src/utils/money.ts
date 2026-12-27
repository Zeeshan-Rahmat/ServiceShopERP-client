export function formatPkr(paisa: number): string {
  const rupees = paisa / 100;
  return `Rs. ${rupees.toLocaleString("en-PK", {
    minimumFractionDigits: paisa % 100 === 0 ? 0 : 2,
    maximumFractionDigits: 2,
  })}`;
}

export function pkrInputToPaisa(input: string): number | null {
  const cleaned = input.trim().replace(/,/g, "");
  if (!/^\d+(\.\d{1,2})?$/.test(cleaned)) return null;

  const [whole, frac = ""] = cleaned.split(".");
  const paisa = Number(whole) * 100 + Number(frac.padEnd(2, "0"));
  return Number.isSafeInteger(paisa) ? paisa : null;
}
