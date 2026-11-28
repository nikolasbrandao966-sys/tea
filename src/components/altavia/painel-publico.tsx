"use client";

import { motion } from "framer-motion";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { CandidatoCard } from "./candidato-card";
import { DonutVotos } from "./donut-votos";
import { MapaAltavia } from "./mapa-altavia";
import { StatusBadge } from "./status-badge";
import { AnimatedNumber } from "./animated-number";
import type { Candidato, Eleicao, Eleitor, StatusEleicao } from "@/lib/types";
import {
  formatarNumero,
  formatarPercentual,
  formatarDataHora,
} from "@/lib/format";
import {
  Vote,
  CheckCircle2,
  MinusCircle,
  XCircle,
  Users,
  Landmark,
  Timer,
  AlertTriangle,
} from "lucide-react";

interface PainelPublicoProps {
  eleicao: Eleicao | null;
  candidatos: Candidato[];
  eleitores: Eleitor[];
  porEstado: [string, number][];
  carregando: boolean;
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.06, type: "spring" as const, stiffness: 120, damping: 18 },
  }),
};

export function PainelPublico({
  eleicao,
  candidatos,
  eleitores,
  porEstado,
  carregando,
}: PainelPublicoProps) {
  const totalEleitores = eleitores.length;

  if (carregando) {
    return (
      <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-10">
        <Skeleton className="h-28 w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-xl" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-4">
          <Skeleton className="aspect-square rounded-xl" />
          <div className="space-y-4 lg:col-span-2">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-28 rounded-xl" />
            ))}
          </div>
          <Skeleton className="h-80 rounded-xl" />
        </div>
      </div>
    );
  }

  if (!eleicao) {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-16">
        <Card className="border-zinc-800 bg-zinc-900/60 text-center">
          <CardContent className="flex flex-col items-center gap-4 p-10">
            <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-950/60 text-emerald-300 ring-1 ring-emerald-800">
              <Vote className="h-8 w-8" />
            </div>
            <h2 className="font-serif text-2xl font-semibold text-zinc-50">
              A apuração ainda não foi configurada
            </h2>
            <p className="max-w-md text-sm leading-relaxed text-zinc-400">
              O Tribunal Eleitoral de Altávia ainda não publicou os dados desta
              eleição. Assim que a apuração for iniciada, os resultados
              aparecerão aqui.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const ordenados = [...candidatos].sort((a, b) => b.votos - a.votos || a.ordem - b.ordem);
  const votosValidos = ordenados.reduce((s, c) => s + c.votos, 0);
  const totalApurado = votosValidos + eleicao.brancos + eleicao.nulos;
  const pctSecoes =
    eleicao.totalSecoes > 0
      ? Math.min(100, (eleicao.secoesApuradas / eleicao.totalSecoes) * 100)
      : 0;
  const lider = ordenados[0];
  const temVotos = votosValidos > 0 || totalApurado > 0;

  const stats = [
    {
      rotulo: "Total apurado",
      valor: totalApurado,
      icone: <Vote className="h-4 w-4" />,
      destaque: "text-emerald-300",
      fundoIcone: "bg-emerald-950/60 text-emerald-300 ring-emerald-900/60",
    },
    {
      rotulo: "Votos válidos",
      valor: votosValidos,
      icone: <CheckCircle2 className="h-4 w-4" />,
      fundoIcone: "bg-zinc-800 text-zinc-300 ring-zinc-700",
    },
    {
      rotulo: "Brancos",
      valor: eleicao.brancos,
      icone: <MinusCircle className="h-4 w-4" />,
      fundoIcone: "bg-zinc-800 text-zinc-300 ring-zinc-700",
    },
    {
      rotulo: "Nulos",
      valor: eleicao.nulos,
      icone: <XCircle className="h-4 w-4" />,
      fundoIcone: "bg-zinc-800 text-zinc-300 ring-zinc-700",
    },
    {
      rotulo: "Eleitorado registrado",
      valor: totalEleitores,
      icone: <Users className="h-4 w-4" />,
      fundoIcone: "bg-amber-950/60 text-amber-300 ring-amber-900/60",
    },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      {/* Faixa de status da eleição */}
      <motion.section
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative overflow-hidden rounded-2xl border border-zinc-800 bg-gradient-to-br from-zinc-900 via-zinc-900/80 to-emerald-950/30 p-5 sm:p-6"
      >
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.25em] text-amber-400/90">
              Tribunal Eleitoral de Altávia · Divulgação oficial
            </p>
            <h2 className="mt-2 font-serif text-xl font-bold leading-tight text-zinc-50 sm:text-2xl">
              {eleicao.titulo}
            </h2>
            <div className="mt-3 flex flex-wrap items-center gap-3">
              <StatusBadge status={eleicao.status} />
              <span className="inline-flex items-center gap-1.5 text-xs text-zinc-500">
                <Timer className="h-3.5 w-3.5" />
                Atualizado em {formatarDataHora(eleicao.atualizadoEm)}
              </span>
            </div>
          </div>

          {/* Progresso das seções */}
          <div className="w-full max-w-xs shrink-0 rounded-xl border border-zinc-800 bg-zinc-950/60 p-4">
            <div className="flex items-baseline justify-between">
              <span className="flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                <Landmark className="h-3.5 w-3.5 text-emerald-400" />
                Seções apuradas
              </span>
              <span className="font-mono text-lg font-bold text-emerald-300">
                {pctSecoes.toFixed(0)}%
              </span>
            </div>
            <Progress
              value={pctSecoes}
              className="mt-2 h-2 bg-zinc-800 [&>div]:bg-emerald-500"
            />
            <p className="mt-2 text-[11px] text-zinc-500">
              {eleicao.secoesApuradas} de {eleicao.totalSecoes} seções apuradas
            </p>
          </div>
        </div>
      </motion.section>

      {/* Cartões de estatísticas */}
      <section
        className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-5"
        aria-label="Estatísticas da apuração"
      >
        {stats.map((s, i) => (
          <motion.div
            key={s.rotulo}
            variants={itemVariants}
            initial="hidden"
            animate="show"
            custom={i}
          >
            <Card className="border-zinc-800 bg-zinc-900/60">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <span
                    className={`inline-flex h-8 w-8 items-center justify-center rounded-lg ring-1 ${s.fundoIcone}`}
                    aria-hidden="true"
                  >
                    {s.icone}
                  </span>
                </div>
                <p className="mt-3 font-mono text-2xl font-bold tabular-nums text-zinc-50">
                  <AnimatedNumber value={s.valor} format={formatarNumero} />
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">{s.rotulo}</p>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </section>

      {eleicao.status === "aguardando" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="flex items-center gap-3 rounded-xl border border-amber-800/50 bg-amber-950/20 px-4 py-3 text-sm text-amber-200/90"
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          A apuração ainda não começou. Os números serão divulgados assim que
          as urnas forem totalizadas pelo TEA.
        </motion.div>
      )}

      {/* Grade principal */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-4">
        {/* Mapa de Altávia — coluna esquerda */}
        <aside className="space-y-6" aria-label="Mapa de Altávia">
          <MapaAltavia eleitores={eleitores} />
        </aside>

        {/* Ranking de candidatos */}
        <section className="space-y-4 lg:col-span-2" aria-label="Resultado por candidato">
          <div className="flex items-baseline justify-between">
            <h3 className="font-serif text-lg font-semibold text-zinc-50">
              Resultado por candidato
            </h3>
            {temVotos && eleicao.status !== "aguardando" && lider && (
              <p className="hidden text-xs text-zinc-500 sm:block">
                Líder:{" "}
                <span className="font-semibold text-zinc-300">{lider.nome}</span>
              </p>
            )}
          </div>

          {ordenados.length === 0 ? (
            <Card className="border-dashed border-zinc-800 bg-zinc-900/40">
              <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
                <Users className="h-10 w-10 text-zinc-600" />
                <p className="text-sm text-zinc-500">
                  Nenhum candidato registrado para esta eleição até o momento.
                </p>
              </CardContent>
            </Card>
          ) : (
            ordenados.map((c, i) => (
              <CandidatoCard
                key={c.id}
                candidato={c}
                posicao={i + 1}
                votosValidos={votosValidos}
                status={eleicao.status as StatusEleicao}
                lider={i === 0 && temVotos}
              />
            ))
          )}
        </section>

        {/* Barra lateral */}
        <aside className="space-y-6" aria-label="Resumo gráfico da apuração">
          <Card className="border-zinc-800 bg-zinc-900/60">
            <CardHeader className="pb-2">
              <CardTitle className="font-serif text-base font-semibold text-zinc-50">
                Distribuição dos votos válidos
              </CardTitle>
            </CardHeader>
            <CardContent>
              <DonutVotos candidatos={ordenados} votosValidos={votosValidos} />
              {ordenados.length > 0 && (
                <ul className="mt-4 space-y-2">
                  {ordenados.slice(0, 6).map((c) => (
                    <li
                      key={c.id}
                      className="flex items-center justify-between gap-2 text-xs"
                    >
                      <span className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-2.5 w-2.5 shrink-0 rounded-full"
                          style={{ backgroundColor: c.cor }}
                          aria-hidden="true"
                        />
                        <span className="truncate text-zinc-300">{c.nome}</span>
                      </span>
                      <span className="shrink-0 font-mono tabular-nums text-zinc-500">
                        {formatarPercentual(c.votos, votosValidos)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>

          <Card className="border-zinc-800 bg-zinc-900/60">
            <CardHeader className="pb-2">
              <CardTitle className="flex items-center gap-2 font-serif text-base font-semibold text-zinc-50">
                <Users className="h-4 w-4 text-amber-400" />
                Eleitorado por região
              </CardTitle>
            </CardHeader>
            <CardContent>
              {totalEleitores === 0 ? (
                <p className="py-4 text-sm text-zinc-500">
                  Nenhum eleitor registrado no cadastro nacional
                  (<code className="text-[11px] text-zinc-600">/voters</code>).
                </p>
              ) : (
                <ul className="space-y-3">
                  {porEstado.map(([uf, qtd]) => (
                    <li key={uf}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-zinc-300">{uf}</span>
                        <span className="font-mono tabular-nums text-zinc-500">
                          {qtd} ·{" "}
                          {formatarPercentual(qtd, totalEleitores, 0)}
                        </span>
                      </div>
                      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-zinc-800">
                        <div
                          className="h-full rounded-full bg-amber-500/70"
                          style={{
                            width: `${(qtd / totalEleitores) * 100}%`,
                          }}
                        />
                      </div>
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-4 border-t border-zinc-800 pt-3 text-[11px] text-zinc-600">
                Cadastro nacional de eleitores do TEA, atualizado em tempo real.
              </p>
            </CardContent>
          </Card>
        </aside>
      </div>
    </div>
  );
}
