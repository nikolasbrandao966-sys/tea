"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { useApuracao, useEleitores } from "@/hooks/use-apuracao";
import { SiteShell } from "@/components/altavia/site-shell";
import { PainelAdmin } from "@/components/altavia/painel-admin";
import { Button } from "@/components/ui/button";
import { Vote } from "lucide-react";

export default function PaginaAdmin() {
  const router = useRouter();
  const { eleicao, candidatos, estadoConexao, mensagemErro } = useApuracao();
  const { eleitores, carregando: carregandoEleitores } = useEleitores();

  return (
    <SiteShell
      estadoConexao={estadoConexao}
      mensagemErro={mensagemErro}
      acaoCabecalho={
        <Button
          asChild
          variant="outline"
          className="border-zinc-700 bg-zinc-900 text-zinc-200 hover:bg-zinc-800"
        >
          <Link href="/">
            <Vote className="h-4 w-4" />
            <span className="hidden sm:inline">Painel público</span>
            <span className="sm:hidden">Público</span>
          </Link>
        </Button>
      }
    >
      <PainelAdmin
        eleicao={eleicao}
        candidatos={candidatos}
        eleitores={eleitores}
        carregando={estadoConexao === "conectando" || carregandoEleitores}
        onVoltar={() => router.push("/")}
      />
    </SiteShell>
  );
}
