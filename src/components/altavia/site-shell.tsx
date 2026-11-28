"use client";

import type { ReactNode } from "react";
import { Crest } from "@/components/altavia/crest";
import { LiveClock } from "@/components/altavia/live-clock";
import { Card, CardContent } from "@/components/ui/card";
import type { EstadoConexao } from "@/hooks/use-apuracao";
import { Wifi, WifiOff } from "lucide-react";

interface SiteShellProps {
  estadoConexao: EstadoConexao;
  mensagemErro?: string | null;
  acaoCabecalho?: ReactNode;
  children: ReactNode;
}

export function SiteShell({
  estadoConexao,
  mensagemErro,
  acaoCabecalho,
  children,
}: SiteShellProps) {
  return (
    <div className="relative flex min-h-screen flex-col bg-[#0a0b0e] text-zinc-100">
      {/* Brilhos de fundo */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-[radial-gradient(60%_60%_at_50%_0%,rgba(16,185,129,0.10),transparent)]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-[radial-gradient(50%_60%_at_50%_100%,rgba(212,160,23,0.05),transparent)]"
      />

      {/* Cabeçalho */}
      <header className="relative z-10 border-b border-zinc-800/80 bg-[#0a0b0e]/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center gap-4 px-4 py-4 sm:py-5">
          <div className="flex min-w-0 flex-1 items-center gap-3 sm:gap-4">
            <Crest className="h-12 w-10 shrink-0 sm:h-14 sm:w-12" />
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-[0.3em] text-amber-400/90 sm:text-[11px]">
                República de Altávia
              </p>
              <h1 className="mt-0.5 font-serif text-2xl font-bold leading-tight text-zinc-50 sm:text-3xl">
                Apuração de Altávia
              </h1>
              <p className="mt-0.5 hidden text-xs text-zinc-500 sm:block">
                Tribunal Eleitoral de Altávia · Divulgação de resultados em
                tempo real
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <div className="hidden flex-col items-end sm:flex">
              <span className="flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-wider text-zinc-500">
                {estadoConexao === "ok" ? (
                  <>
                    <Wifi className="h-3.5 w-3.5 text-emerald-400" />
                    Conectado
                  </>
                ) : estadoConexao === "conectando" ? (
                  "Conectando…"
                ) : (
                  <>
                    <WifiOff className="h-3.5 w-3.5 text-red-400" />
                    Sem conexão
                  </>
                )}
              </span>
              <span className="font-mono text-sm font-semibold tabular-nums text-zinc-300">
                <LiveClock />
              </span>
            </div>

            {acaoCabecalho}
          </div>
        </div>
        <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-amber-500/70 to-transparent" />
      </header>

      {/* Conteúdo */}
      <main className="relative z-10 flex-1">
        {estadoConexao === "erro" ? (
          <div className="mx-auto w-full max-w-2xl px-4 py-16">
            <Card className="border-red-900/50 bg-red-950/15">
              <CardContent className="flex flex-col items-center gap-3 p-8 text-center">
                <WifiOff className="h-10 w-10 text-red-400" />
                <h2 className="font-serif text-xl font-semibold">
                  Não foi possível conectar ao banco de dados
                </h2>
                <p className="text-sm leading-relaxed text-red-200/80">
                  O Firebase Realtime Database recusou a conexão
                  {mensagemErro ? ` (${mensagemErro})` : ""}. Verifique as
                  regras de segurança do banco em{" "}
                  <code className="rounded bg-black/30 px-1.5 py-0.5 text-xs">
                    texnk-87824-default-rtdb
                  </code>
                  , permitindo leitura e escrita nos nós{" "}
                  <code className="text-xs">/apuracao</code> e{" "}
                  <code className="text-xs">/voters</code>.
                </p>
              </CardContent>
            </Card>
          </div>
        ) : (
          children
        )}
      </main>

      {/* Rodapé */}
      <footer className="relative z-10 mt-auto border-t border-zinc-800/80 bg-[#0a0b0e]/85">
        <div className="mx-auto flex w-full max-w-6xl flex-col items-center gap-3 px-4 py-6 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex items-center gap-3">
            <Crest className="h-8 w-7" />
            <div>
              <p className="text-sm font-semibold text-zinc-300">
                Tribunal Eleitoral de Altávia (TEA)
              </p>
              <p className="text-xs text-zinc-600">
                Divulgação oficial de resultados eleitorais
              </p>
            </div>
          </div>
          <p className="text-xs text-zinc-600">
            © 2026 República de Altávia · Resultados atualizados em tempo real
            via Firebase
          </p>
        </div>
      </footer>
    </div>
  );
}
