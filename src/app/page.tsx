"use client";

import { useApuracao, useEleitores } from "@/hooks/use-apuracao";
import { SiteShell } from "@/components/altavia/site-shell";
import { PainelPublico } from "@/components/altavia/painel-publico";

export default function Home() {
  const { eleicao, candidatos, estadoConexao, mensagemErro } = useApuracao();
  const { eleitores, porEstado, carregando: carregandoEleitores } =
    useEleitores();

  return (
    <SiteShell estadoConexao={estadoConexao} mensagemErro={mensagemErro}>
      <PainelPublico
        eleicao={eleicao}
        candidatos={candidatos}
        eleitores={eleitores}
        porEstado={porEstado}
        carregando={estadoConexao === "conectando" || carregandoEleitores}
      />
    </SiteShell>
  );
}
