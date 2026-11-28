"use client";

import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ESTADOS_ALTAVIA, type Eleitor, type EstadoAltavia } from "@/lib/types";
import { formatarNumero, formatarPercentual } from "@/lib/format";
import { Compass, MapPin } from "lucide-react";

/* Cores de identificação de cada estado no mapa (mesma ordem de ESTADOS_ALTAVIA) */
const TINTAS_ESTADO: Record<string, string> = {
  "Nova Orlands":
    "bg-emerald-950/30 hover:bg-emerald-900/40 hover:ring-emerald-700/60",
  AltaVilla: "bg-zinc-800/50 hover:bg-zinc-700/50 hover:ring-zinc-600/60",
  "Nova Carolina":
    "bg-amber-950/25 hover:bg-amber-900/35 hover:ring-amber-700/60",
};

const TINTA_PADRAO = "bg-zinc-800/40 hover:bg-zinc-700/40 hover:ring-zinc-600/60";

function contarEleitores(eleitores: Eleitor[], estado: EstadoAltavia): number {
  const alvos = new Set([estado.nome.toLowerCase(), estado.sigla.toLowerCase()]);
  return eleitores.filter((e) => alvos.has((e.state ?? "").trim().toLowerCase())
    ).length;
}

interface MapaAltaviaProps {
  eleitores: Eleitor[];
}

export function MapaAltavia({ eleitores }: MapaAltaviaProps) {
  const total = eleitores.length;

  const contagens = useMemo(
    () =>
      ESTADOS_ALTAVIA.map((estado) => ({
        estado,
        qtd: contarEleitores(eleitores, estado),
      })),
    [eleitores]
  );

  return (
    <Card className="border-zinc-800 bg-zinc-900/60">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between font-serif text-base font-semibold text-zinc-50">
          <span className="flex items-center gap-2">
            <MapPin className="h-4 w-4 text-emerald-400" />
            Mapa de Altávia
          </span>
          <Compass
            className="h-4 w-4 text-zinc-600"
            aria-label="Norte"
          />
        </CardTitle>
      </CardHeader>
      <CardContent>
        {/* Mapa quadrado — dividido em estados, de cima para baixo */}
        <div className="relative aspect-square w-full overflow-hidden rounded-xl border border-zinc-700/80 shadow-[inset_0_0_24px_rgba(0,0,0,0.45)]">
          <ul className="flex h-full w-full flex-col divide-y divide-zinc-700/70">
            {contagens.map(({ estado, qtd }) => (
              <li
                key={estado.nome}
                className={`group flex flex-1 flex-col items-center justify-center gap-1 px-3 text-center ring-inset ring-transparent transition-colors ${
                  TINTAS_ESTADO[estado.nome] ?? TINTA_PADRAO
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="rounded-md border border-zinc-600/70 bg-zinc-950/70 px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-zinc-300">
                    {estado.sigla}
                  </span>
                  <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                    Estado
                  </span>
                </div>
                <p className="font-serif text-sm font-bold leading-tight text-zinc-50 sm:text-base">
                  {estado.nome}
                </p>
                <p className="font-mono text-[11px] tabular-nums text-zinc-400">
                  {formatarNumero(qtd)}{" "}
                  {qtd === 1 ? "eleitor" : "eleitores"}
                  <span className="text-zinc-600">
                    {" "}
                    · {formatarPercentual(qtd, total, 0)}
                  </span>
                </p>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-3 text-[11px] leading-relaxed text-zinc-600">
          República de Altávia — {ESTADOS_ALTAVIA.length} estados. {" "}
          {formatarNumero(total)}{" "}
          {total === 1 ? "eleitor registrado" : "eleitores registrados"} no
          cadastro nacional do TEA.
        </p>
      </CardContent>
    </Card>
  );
}
