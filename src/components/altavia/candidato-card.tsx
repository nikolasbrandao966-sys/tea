"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { AnimatedNumber } from "./animated-number";
import type { Candidato, StatusEleicao } from "@/lib/types";
import { calcularPercentual, formatarNumero, formatarPercentual, iniciais } from "@/lib/format";
import { Crown, Medal, TrendingUp } from "lucide-react";

interface CandidatoCardProps {
  candidato: Candidato;
  posicao: number;
  votosValidos: number;
  status: StatusEleicao;
  lider: boolean;
}

export function CandidatoCard({
  candidato,
  posicao,
  votosValidos,
  status,
  lider,
}: CandidatoCardProps) {
  const pct = calcularPercentual(candidato.votos, votosValidos);

  return (
    <motion.article
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 120, damping: 20 }}
      className={`relative overflow-hidden rounded-xl border p-4 sm:p-5 transition-colors ${
        lider
          ? "border-amber-600/50 bg-gradient-to-br from-amber-950/25 via-zinc-900/80 to-zinc-900/80"
          : "border-zinc-800 bg-zinc-900/60 hover:border-zinc-700"
      }`}
      aria-label={`Candidato ${candidato.nome}, ${candidato.votos} votos`}
    >
      <div className="flex items-center gap-3 sm:gap-4">
        {/* Posição */}
        <div
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-sm font-bold ${
            posicao === 1
              ? "bg-amber-400/15 text-amber-300"
              : "bg-zinc-800 text-zinc-400"
          }`}
          aria-hidden="true"
        >
          {posicao === 1 ? <Medal className="h-4 w-4" /> : posicao}
        </div>

        {/* Avatar */}
        <div
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-sm font-bold text-zinc-950 shadow-lg sm:h-12 sm:w-12"
          style={{ backgroundColor: candidato.cor }}
          aria-hidden="true"
        >
          {iniciais(candidato.nome)}
        </div>

        {/* Identificação */}
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="truncate font-serif text-base font-semibold text-zinc-50 sm:text-lg">
              {candidato.nome}
            </h3>
            {lider &&
              status !== "aguardando" &&
              (status === "finalizada" ? (
                <Badge className="gap-1 border-amber-500/60 bg-amber-500/15 text-amber-300">
                  <Crown className="h-3.5 w-3.5" />
                  ELEITO/A
                </Badge>
              ) : (
                <Badge className="gap-1 border-emerald-500/60 bg-emerald-500/15 text-emerald-300">
                  <TrendingUp className="h-3.5 w-3.5" />
                  LIDERA
                </Badge>
              ))}
          </div>
          <p className="mt-0.5 truncate text-xs text-zinc-400 sm:text-sm">
            {candidato.partido}
            {candidato.numero > 0 && (
              <span className="ml-1.5 rounded bg-zinc-800 px-1.5 py-0.5 font-mono text-[11px] text-zinc-300">
                nº {String(candidato.numero).padStart(2, "0")}
              </span>
            )}
          </p>
          {candidato.slogan && (
            <p className="mt-1 hidden truncate text-xs italic text-zinc-500 sm:block">
              “{candidato.slogan}”
            </p>
          )}
        </div>

        {/* Números */}
        <div className="shrink-0 text-right">
          <p className="font-mono text-xl font-bold tabular-nums text-zinc-50 sm:text-2xl">
            <AnimatedNumber value={candidato.votos} format={formatarNumero} />
          </p>
          <p className="text-xs text-zinc-400 sm:text-sm">
            {formatarPercentual(candidato.votos, votosValidos, 1)}
            <span className="text-zinc-600"> dos válidos</span>
          </p>
        </div>
      </div>

      {/* Barra de progresso */}
      <div
        className="mt-3 h-2 overflow-hidden rounded-full bg-zinc-800"
        role="progressbar"
        aria-valuenow={Math.round(pct)}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-label={`Percentual de votos de ${candidato.nome}`}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ backgroundColor: candidato.cor }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ type: "spring", stiffness: 60, damping: 20 }}
        />
      </div>
    </motion.article>
  );
}
