const fmtInt = new Intl.NumberFormat("pt-BR");

export function formatarNumero(valor: number | null | undefined): string {
  return fmtInt.format(valor ?? 0);
}

export function formatarPercentual(
  parte: number | null | undefined,
  total: number | null | undefined,
  casas = 1
): string {
  const t = total ?? 0;
  if (t <= 0) return "—";
  const pct = ((parte ?? 0) / t) * 100;
  return `${pct.toLocaleString("pt-BR", {
    minimumFractionDigits: casas,
    maximumFractionDigits: casas,
  })}%`;
}

export function calcularPercentual(
  parte: number | null | undefined,
  total: number | null | undefined
): number {
  const t = total ?? 0;
  if (t <= 0) return 0;
  return ((parte ?? 0) / t) * 100;
}

export function formatarDataHora(ts: number | null | undefined): string {
  if (!ts) return "—";
  return new Date(ts).toLocaleString("pt-BR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function formatarHora(ts: number | null | undefined): string {
  if (!ts) return "—";
  return new Date(ts).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

export function iniciais(nome: string): string {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p.charAt(0).toUpperCase())
    .join("");
}

export const FAIXAS_ETARIAS = ["16-24", "25-34", "35-44", "45-59", "60+"];
export const GENEROS = ["M", "F", "Outro"];
