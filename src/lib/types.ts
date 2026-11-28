export type StatusEleicao = "aguardando" | "apurando" | "finalizada";

export interface Eleicao {
  titulo: string;
  cargo: string;
  status: StatusEleicao;
  totalSecoes: number;
  secoesApuradas: number;
  brancos: number;
  nulos: number;
  atualizadoEm: number | null;
}

export interface Candidato {
  id: string;
  nome: string;
  partido: string;
  numero: number;
  slogan: string;
  votos: number;
  cor: string;
  ordem: number;
}

export interface Eleitor {
  id: string;
  name: string;
  state: string;
  ageGroup: string;
  gender: string;
  createdAt: number;
}

export interface ConfigApuracao {
  adminSenha: string | null;
}

export interface ApuracaoSnapshot {
  eleicao: Eleicao | null;
  candidatos: Candidato[];
  config: ConfigApuracao;
}

export const ELEICAO_PADRAO: Eleicao = {
  titulo: "Eleição para Governador-Geral de Altávia – 2027",
  cargo: "Governador-Geral de Altávia",
  status: "aguardando",
  totalSecoes: 1,
  secoesApuradas: 0,
  brancos: 0,
  nulos: 0,
  atualizadoEm: null,
};

export interface EstadoAltavia {
  nome: string;
  sigla: string;
}

/* Estados da República de Altávia, na ordem em que aparecem no mapa (de cima para baixo) */
export const ESTADOS_ALTAVIA: EstadoAltavia[] = [
  { nome: "Nova Orlands", sigla: "NO" },
  { nome: "AltaVilla", sigla: "AV" },
  { nome: "Nova Carolina", sigla: "NC" },
];

export const CORES_PARTIDO = [
  "#10b981",
  "#f59e0b",
  "#ef4444",
  "#8b5cf6",
  "#14b8a6",
  "#f97316",
  "#ec4899",
  "#84cc16",
  "#06b6d4",
  "#a3a3a3",
];
