"use client";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
} from "recharts";
import type { Candidato } from "@/lib/types";
import { formatarNumero, formatarPercentual } from "@/lib/format";

interface DonutVotosProps {
  candidatos: Candidato[];
  votosValidos: number;
}

export function DonutVotos({ candidatos, votosValidos }: DonutVotosProps) {
  const dados = candidatos
    .slice()
    .sort((a, b) => b.votos - a.votos)
    .map((c) => ({
      nome: c.nome,
      votos: c.votos,
      cor: c.cor,
    }));

  if (votosValidos <= 0) {
    return (
      <div className="flex h-64 items-center justify-center rounded-xl border border-dashed border-zinc-800 text-sm text-zinc-500">
        Aguardando os primeiros votos apurados
      </div>
    );
  }

  return (
    <div className="relative h-64">
      <ResponsiveContainer width="100%" height="100%">
        <PieChart>
          <Pie
            data={dados}
            dataKey="votos"
            nameKey="nome"
            innerRadius="62%"
            outerRadius="90%"
            paddingAngle={2}
            strokeWidth={0}
            startAngle={90}
            endAngle={-270}
          >
            {dados.map((d) => (
              <Cell key={d.nome} fill={d.cor} />
            ))}
          </Pie>
          <Tooltip
            contentStyle={{
              backgroundColor: "rgba(24, 24, 27, 0.95)",
              border: "1px solid #3f3f46",
              borderRadius: "0.5rem",
              color: "#fafafa",
              fontSize: "0.8rem",
            }}
            formatter={(valor: number, nome: string) => [
              `${formatarNumero(valor)} votos · ${formatarPercentual(
                valor,
                votosValidos
              )}`,
              nome,
            ]}
          />
        </PieChart>
      </ResponsiveContainer>
      <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[10px] uppercase tracking-widest text-zinc-500">
          Votos válidos
        </span>
        <span className="font-mono text-2xl font-bold text-zinc-50">
          {formatarNumero(votosValidos)}
        </span>
      </div>
    </div>
  );
}
