"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { onValue, ref, set, update, push, remove, get } from "firebase/database";
import { db } from "@/lib/firebase";
import {
  type ApuracaoSnapshot,
  type Candidato,
  type Eleicao,
  type Eleitor,
  ELEICAO_PADRAO,
} from "@/lib/types";

export type EstadoConexao = "conectando" | "ok" | "erro";

export function useApuracao() {
  const [snapshot, setSnapshot] = useState<ApuracaoSnapshot>({
    eleicao: null,
    candidatos: [],
    config: { adminSenha: null },
  });
  const [estadoConexao, setEstadoConexao] = useState<EstadoConexao>("conectando");
  const [mensagemErro, setMensagemErro] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onValue(
      ref(db, "apuracao"),
      (snap) => {
        const data = (snap.val() ?? {}) as Record<string, unknown>;
        const eleicaoRaw = (data.eleicao ?? null) as Partial<Eleicao> | null;
        const eleicao: Eleicao | null = eleicaoRaw
          ? {
              ...ELEICAO_PADRAO,
              ...eleicaoRaw,
              totalSecoes: Number(eleicaoRaw.totalSecoes ?? 0),
              secoesApuradas: Number(eleicaoRaw.secoesApuradas ?? 0),
              brancos: Number(eleicaoRaw.brancos ?? 0),
              nulos: Number(eleicaoRaw.nulos ?? 0),
            }
          : null;

        const candidatosRaw = (data.candidatos ?? {}) as Record<
          string,
          Partial<Candidato>
        >;
        const candidatos: Candidato[] = Object.entries(candidatosRaw).map(
          ([id, c]) => ({
            id,
            nome: String(c.nome ?? "Sem nome"),
            partido: String(c.partido ?? ""),
            numero: Number(c.numero ?? 0),
            slogan: String(c.slogan ?? ""),
            votos: Number(c.votos ?? 0),
            cor: String(c.cor ?? "#a3a3a3"),
            ordem: Number(c.ordem ?? 99),
          })
        );

        const configRaw = (data.config ?? {}) as { adminSenha?: string | null };
        setSnapshot({
          eleicao,
          candidatos,
          config: { adminSenha: configRaw.adminSenha ?? null },
        });
        setEstadoConexao("ok");
        setMensagemErro(null);
      },
      (erro) => {
        setEstadoConexao("erro");
        setMensagemErro(erro.message);
      }
    );
    return unsubscribe;
  }, []);

  return { ...snapshot, estadoConexao, mensagemErro };
}

export function useEleitores() {
  const [eleitores, setEleitores] = useState<Eleitor[]>([]);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const unsubscribe = onValue(
      ref(db, "voters"),
      (snap) => {
        const data = (snap.val() ?? {}) as Record<string, Partial<Eleitor>>;
        setEleitores(
          Object.entries(data).map(([id, v]) => ({
            id: String(v.id ?? id),
            name: String(v.name ?? "Sem nome"),
            state: String(v.state ?? ""),
            ageGroup: String(v.ageGroup ?? ""),
            gender: String(v.gender ?? ""),
            createdAt: Number(v.createdAt ?? 0),
          }))
        );
        setCarregando(false);
      },
      () => setCarregando(false)
    );
    return unsubscribe;
  }, []);

  const porEstado = useMemo(() => {
    const mapa = new Map<string, number>();
    for (const e of eleitores) {
      mapa.set(e.state, (mapa.get(e.state) ?? 0) + 1);
    }
    return [...mapa.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);
  }, [eleitores]);

  return { eleitores, porEstado, carregando };
}

/* ------------------------------------------------------------------ */
/* Ações administrativas (escrita)                                     */
/* ------------------------------------------------------------------ */

export function tocarAtualizacao(obj: Record<string, unknown>) {
  return update(ref(db), {
    "apuracao/eleicao/atualizadoEm": Date.now(),
    ...obj,
  });
}

export function salvarEleicao(eleicao: Eleicao) {
  return set(ref(db, "apuracao/eleicao"), {
    ...eleicao,
    atualizadoEm: Date.now(),
  });
}

export function adicionarCandidato(
  c: Omit<Candidato, "id">
): Promise<string | null> {
  const novo = push(ref(db, "apuracao/candidatos"));
  return set(novo, c).then(() => novo.key);
}

export function atualizarCandidato(id: string, campos: Partial<Candidato>) {
  const updates: Record<string, unknown> = {
    "apuracao/eleicao/atualizadoEm": Date.now(),
  };
  for (const [k, v] of Object.entries(campos)) {
    updates[`apuracao/candidatos/${id}/${k}`] = v;
  }
  return update(ref(db), updates);
}

export function definirVotos(id: string, votos: number) {
  return tocarAtualizacao({ [`apuracao/candidatos/${id}/votos`]: votos });
}

export function removerCandidato(id: string) {
  return tocarAtualizacao({ [`apuracao/candidatos/${id}`]: null });
}

export function reordenarCandidato(
  id: string,
  ordem: number,
  outroId: string,
  outraOrdem: number
) {
  return update(ref(db), {
    [`apuracao/candidatos/${id}/ordem`]: outraOrdem,
    [`apuracao/candidatos/${outroId}/ordem`]: ordem,
    "apuracao/eleicao/atualizadoEm": Date.now(),
  });
}

export function zerarVotos(ids: string[]) {
  const updates: Record<string, unknown> = {
    "apuracao/eleicao/secoesApuradas": 0,
    "apuracao/eleicao/brancos": 0,
    "apuracao/eleicao/nulos": 0,
    "apuracao/eleicao/atualizadoEm": Date.now(),
  };
  for (const id of ids) {
    updates[`apuracao/candidatos/${id}/votos`] = 0;
  }
  return update(ref(db), updates);
}

export function apagarApuracao() {
  return remove(ref(db, "apuracao"));
}

export async function verificarSenha(senha: string): Promise<{
  ok: boolean;
  senhaDefinida: boolean;
}> {
  const snap = await get(ref(db, "apuracao/config/adminSenha"));
  const salva = snap.val() as string | null;
  if (salva === null) {
    return { ok: senha === "TSE@2027", senhaDefinida: false };
  }
  return { ok: senha === salva, senhaDefinida: true };
}

export function definirSenha(novaSenha: string) {
  return set(ref(db, "apuracao/config/adminSenha"), novaSenha);
}

export function adicionarEleitor(
  e: Omit<Eleitor, "id" | "createdAt">
): Promise<string | null> {
  const novo = push(ref(db, "voters"));
  return set(novo, { ...e, id: novo.key, createdAt: Date.now() }).then(
    () => novo.key
  );
}

export function removerEleitor(id: string) {
  return remove(ref(db, `voters/${id}`));
}
