"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { get, ref, set } from "firebase/database";
import { db } from "@/lib/firebase";
import {
  adicionarCandidato,
  atualizarCandidato,
  definirVotos,
  definirSenha,
  removerCandidato,
  reordenarCandidato,
  removerEleitor,
  salvarEleicao,
  zerarVotos,
  apagarApuracao,
  verificarSenha,
  adicionarEleitor,
} from "@/hooks/use-apuracao";
import type { Candidato, Eleicao, Eleitor, StatusEleicao } from "@/lib/types";
import { CORES_PARTIDO, ESTADOS_ALTAVIA } from "@/lib/types";
import { FAIXAS_ETARIAS, GENEROS, formatarDataHora, formatarNumero } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import {
  ShieldCheck,
  Lock,
  LogOut,
  Save,
  Plus,
  Trash2,
  Pencil,
  ChevronUp,
  ChevronDown,
  Minus,
  Users,
  Vote,
  KeyRound,
  Sparkles,
  Eraser,
  AlertTriangle,
  Loader2,
} from "lucide-react";

interface PainelAdminProps {
  eleicao: Eleicao | null;
  candidatos: Candidato[];
  eleitores: Eleitor[];
  carregando: boolean;
  onVoltar: () => void;
}

/* ------------------------------------------------------------------ */
/* Campo de votos com edição rápida                                   */
/* ------------------------------------------------------------------ */

function CampoVotos({ id, votos }: { id: string; votos: number }) {
  const [valor, setValor] = useState(String(votos));

  const commit = (novo: number) => {
    const v = Math.max(0, Math.round(novo));
    setValor(String(v));
    definirVotos(id, v).catch(() => undefined);
  };

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 border-zinc-700"
        aria-label="Diminuir dez votos"
        onClick={() => commit(votos - 10)}
      >
        <Minus className="h-3 w-3" />
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 border-zinc-700"
        aria-label="Diminuir um voto"
        onClick={() => commit(votos - 1)}
      >
        −1
      </Button>
      <Input
        type="number"
        min={0}
        value={valor}
        onChange={(e) => setValor(e.target.value)}
        onBlur={() => commit(Number(valor || 0))}
        onKeyDown={(e) => {
          if (e.key === "Enter") commit(Number(valor || 0));
        }}
        className="h-8 w-24 border-zinc-700 bg-zinc-950 text-center font-mono tabular-nums"
        aria-label="Total de votos"
      />
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 border-zinc-700"
        aria-label="Aumentar um voto"
        onClick={() => commit(votos + 1)}
      >
        +1
      </Button>
      <Button
        variant="outline"
        size="icon"
        className="h-8 w-8 border-zinc-700"
        aria-label="Aumentar dez votos"
        onClick={() => commit(votos + 10)}
      >
        <Plus className="h-3 w-3" />
      </Button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Painel                                                             */
/* ------------------------------------------------------------------ */

export function PainelAdmin({
  eleicao,
  candidatos,
  eleitores,
  carregando,
  onVoltar,
}: PainelAdminProps) {
  const [verificando, setVerificando] = useState(false);
  const [senha, setSenha] = useState("");
  const { toast } = useToast();

  const logado = useSyncExternalStore(
    (cb) => {
      window.addEventListener("storage", cb);
      return () => window.removeEventListener("storage", cb);
    },
    () => window.localStorage.getItem("altavia-admin") === "1",
    () => false
  );

  const gravarSessao = (ativo: boolean) => {
    if (ativo) {
      window.localStorage.setItem("altavia-admin", "1");
    } else {
      window.localStorage.removeItem("altavia-admin");
    }
    window.dispatchEvent(new Event("storage"));
  };

  const entrar = async (e: React.FormEvent) => {
    e.preventDefault();
    setVerificando(true);
    try {
      const { ok } = await verificarSenha(senha);
      if (ok) {
        gravarSessao(true);
        toast({ title: "Acesso liberado", description: "Bem-vindo(a) ao painel do TEA." });
      } else {
        toast({
          title: "Senha incorreta",
          description: "Verifique a senha de administrador e tente novamente.",
          variant: "destructive",
        });
      }
    } finally {
      setVerificando(false);
    }
  };

  const sair = () => {
    gravarSessao(false);
    onVoltar();
  };

  if (!logado) {
    return (
      <div className="mx-auto w-full max-w-md px-4 py-16">
        <Card className="border-zinc-800 bg-zinc-900/60">
          <CardHeader className="items-center text-center">
            <div className="mx-auto mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-950/60 text-emerald-300 ring-1 ring-emerald-800">
              <Lock className="h-7 w-7" />
            </div>
            <CardTitle className="font-serif text-xl">Área do Administrador</CardTitle>
            <CardDescription>
              Acesso restrito ao Tribunal Eleitoral de Altávia (TEA)
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={entrar} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="senha-admin">Senha de administrador</Label>
                <Input
                  id="senha-admin"
                  type="password"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  placeholder="••••••••"
                  autoFocus
                  required
                />
              </div>
              <Button
                type="submit"
                className="w-full bg-emerald-600 hover:bg-emerald-500"
                disabled={verificando}
              >
                {verificando ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ShieldCheck className="h-4 w-4" />
                )}
                Entrar
              </Button>
              <Button
                type="button"
                variant="ghost"
                className="w-full text-zinc-400"
                onClick={onVoltar}
              >
                Voltar ao painel público
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-6xl space-y-6 px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl font-bold text-zinc-50">
            Painel do Administrador
          </h2>
          <p className="text-sm text-zinc-400">
            Tribunal Eleitoral de Altávia — alterações publicadas em tempo real
          </p>
        </div>
        <Button variant="outline" onClick={sair} className="border-zinc-700">
          <LogOut className="h-4 w-4" />
          Sair
        </Button>
      </div>

      <Tabs defaultValue="apuracao" className="w-full">
        <TabsList className="h-auto w-full flex-wrap justify-start gap-1 rounded-xl border border-zinc-800 bg-zinc-900 p-1">
          <TabsTrigger value="apuracao" className="gap-2">
            <Vote className="h-4 w-4" />
            Apuração
          </TabsTrigger>
          <TabsTrigger value="candidatos" className="gap-2">
            <Users className="h-4 w-4" />
            Candidatos
          </TabsTrigger>
          <TabsTrigger value="eleitores" className="gap-2">
            <Users className="h-4 w-4" />
            Eleitores
          </TabsTrigger>
          <TabsTrigger value="config" className="gap-2">
            <KeyRound className="h-4 w-4" />
            Configurações
          </TabsTrigger>
        </TabsList>

        <TabsContent value="apuracao" className="mt-6">
          <AbaApuracao
            key={eleicao?.atualizadoEm ?? "aguardando"}
            eleicao={eleicao}
            candidatos={candidatos}
            carregando={carregando}
          />
        </TabsContent>
        <TabsContent value="candidatos" className="mt-6">
          <AbaCandidatos candidatos={candidatos} />
        </TabsContent>
        <TabsContent value="eleitores" className="mt-6">
          <AbaEleitores eleitores={eleitores} />
        </TabsContent>
        <TabsContent value="config" className="mt-6">
          <AbaConfiguracoes candidatos={candidatos} />
        </TabsContent>
      </Tabs>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Aba: Apuração                                                      */
/* ------------------------------------------------------------------ */

function AbaApuracao({
  eleicao,
  candidatos,
  carregando,
}: {
  eleicao: Eleicao | null;
  candidatos: Candidato[];
  carregando: boolean;
}) {
  const { toast } = useToast();
  const [rascunho, setRascunho] = useState<Eleicao | null>(eleicao);
  const [salvando, setSalvando] = useState(false);

  if (carregando || !rascunho) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-64 rounded-xl" />
        <Skeleton className="h-48 rounded-xl" />
      </div>
    );
  }

  const atualizar = (campos: Partial<Eleicao>) =>
    setRascunho((r) => (r ? { ...r, ...campos } : r));

  const salvar = async () => {
    if (!rascunho) return;
    setSalvando(true);
    try {
      await salvarEleicao({
        ...rascunho,
        totalSecoes: Math.max(1, Number(rascunho.totalSecoes) || 1),
        secoesApuradas: Math.max(
          0,
          Math.min(Number(rascunho.secoesApuradas) || 0, Number(rascunho.totalSecoes) || 1)
        ),
        brancos: Math.max(0, Number(rascunho.brancos) || 0),
        nulos: Math.max(0, Number(rascunho.nulos) || 0),
      });
      toast({ title: "Apuração atualizada", description: "Os dados foram publicados no painel público." });
    } catch {
      toast({ title: "Falha ao salvar", variant: "destructive" });
    } finally {
      setSalvando(false);
    }
  };

  const ordenados = [...candidatos].sort((a, b) => a.ordem - b.ordem || b.votos - a.votos);
  const votosValidos = candidatos.reduce((s, c) => s + c.votos, 0);

  return (
    <div className="space-y-6">
      <Card className="border-zinc-800 bg-zinc-900/60">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Dados da eleição</CardTitle>
          <CardDescription>
            Título, cargo e totais divulgados no painel público.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="titulo">Título da eleição</Label>
              <Input
                id="titulo"
                value={rascunho.titulo}
                onChange={(e) => atualizar({ titulo: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cargo">Cargo disputado</Label>
              <Input
                id="cargo"
                value={rascunho.cargo}
                onChange={(e) => atualizar({ cargo: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <Select
                value={rascunho.status}
                onValueChange={(v) => atualizar({ status: v as StatusEleicao })}
              >
                <SelectTrigger id="status">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="aguardando">Aguardando início</SelectItem>
                  <SelectItem value="apurando">Apurando</SelectItem>
                  <SelectItem value="finalizada">Finalizada</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="total-secoes">Total de seções</Label>
              <Input
                id="total-secoes"
                type="number"
                min={1}
                value={rascunho.totalSecoes}
                onChange={(e) => atualizar({ totalSecoes: Number(e.target.value) })}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="secoes-apuradas">Seções apuradas</Label>
              <div className="flex gap-1.5">
                <Input
                  id="secoes-apuradas"
                  type="number"
                  min={0}
                  max={rascunho.totalSecoes}
                  value={rascunho.secoesApuradas}
                  onChange={(e) => atualizar({ secoesApuradas: Number(e.target.value) })}
                />
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0 border-zinc-700"
                  aria-label="Apurar mais uma seção"
                  onClick={() =>
                    atualizar({
                      secoesApuradas: Math.min(rascunho.totalSecoes, rascunho.secoesApuradas + 1),
                    })
                  }
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div className="space-y-2">
                <Label htmlFor="brancos">Brancos</Label>
                <Input
                  id="brancos"
                  type="number"
                  min={0}
                  value={rascunho.brancos}
                  onChange={(e) => atualizar({ brancos: Number(e.target.value) })}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="nulos">Nulos</Label>
                <Input
                  id="nulos"
                  type="number"
                  min={0}
                  value={rascunho.nulos}
                  onChange={(e) => atualizar({ nulos: Number(e.target.value) })}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between rounded-xl border border-zinc-800 bg-zinc-950/50 px-4 py-3">
            <p className="text-xs text-zinc-500">
              Válidos atuais: <span className="font-mono text-zinc-300">{formatarNumero(votosValidos)}</span>
              {" · "}Última publicação: {formatarDataHora(eleicao?.atualizadoEm)}
            </p>
            <Button
              onClick={salvar}
              disabled={salvando}
              className="bg-emerald-600 hover:bg-emerald-500"
            >
              {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              Salvar alterações
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="border-zinc-800 bg-zinc-900/60">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Votos por candidato</CardTitle>
          <CardDescription>
            Ajuste rápido — cada alteração é publicada imediatamente no painel público.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {ordenados.length === 0 ? (
            <p className="py-6 text-center text-sm text-zinc-500">
              Nenhum candidato cadastrado. Use a aba Candidatos.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-800">
              {ordenados.map((c) => (
                <li key={c.id} className="flex flex-wrap items-center justify-between gap-3 py-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-xs font-bold text-zinc-950"
                      style={{ backgroundColor: c.cor }}
                      aria-hidden="true"
                    >
                      {c.numero > 0 ? String(c.numero).padStart(2, "0") : "–"}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-zinc-100">{c.nome}</p>
                      <p className="truncate text-xs text-zinc-500">{c.partido}</p>
                    </div>
                  </div>
                  <CampoVotos key={`${c.id}-${c.votos}`} id={c.id} votos={c.votos} />
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Aba: Candidatos                                                    */
/* ------------------------------------------------------------------ */

function AbaCandidatos({ candidatos }: { candidatos: Candidato[] }) {
  const { toast } = useToast();
  const [nome, setNome] = useState("");
  const [partido, setPartido] = useState("");
  const [numero, setNumero] = useState("");
  const [slogan, setSlogan] = useState("");
  const [cor, setCor] = useState(CORES_PARTIDO[0]);
  const [votosIniciais, setVotosIniciais] = useState("0");
  const [salvando, setSalvando] = useState(false);

  const [editando, setEditando] = useState<Candidato | null>(null);
  const [edicao, setEdicao] = useState({
    nome: "",
    partido: "",
    numero: "0",
    slogan: "",
    cor: "#10b981",
  });

  const proximaOrdem =
    candidatos.length > 0 ? Math.max(...candidatos.map((c) => c.ordem)) + 1 : 1;

  const adicionar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;
    setSalvando(true);
    try {
      await adicionarCandidato({
        nome: nome.trim(),
        partido: partido.trim(),
        numero: Math.max(0, Number(numero) || 0),
        slogan: slogan.trim(),
        votos: Math.max(0, Number(votosIniciais) || 0),
        cor,
        ordem: proximaOrdem,
      });
      setNome("");
      setPartido("");
      setNumero("");
      setSlogan("");
      setVotosIniciais("0");
      toast({ title: "Candidato cadastrado", description: nome.trim() });
    } catch {
      toast({ title: "Falha ao cadastrar", variant: "destructive" });
    } finally {
      setSalvando(false);
    }
  };

  const abrirEdicao = (c: Candidato) => {
    setEditando(c);
    setEdicao({
      nome: c.nome,
      partido: c.partido,
      numero: String(c.numero),
      slogan: c.slogan,
      cor: c.cor,
    });
  };

  const salvarEdicao = async () => {
    if (!editando) return;
    await atualizarCandidato(editando.id, {
      nome: edicao.nome.trim() || editando.nome,
      partido: edicao.partido.trim(),
      numero: Math.max(0, Number(edicao.numero) || 0),
      slogan: edicao.slogan.trim(),
      cor: edicao.cor,
    });
    toast({ title: "Candidato atualizado" });
    setEditando(null);
  };

  const excluir = async (c: Candidato) => {
    await removerCandidato(c.id);
    toast({ title: "Candidato removido", description: c.nome, variant: "destructive" });
  };

  const mover = (c: Candidato, direcao: -1 | 1) => {
    const ordenados = [...candidatos].sort((a, b) => a.ordem - b.ordem);
    const i = ordenados.findIndex((x) => x.id === c.id);
    const j = i + direcao;
    if (i < 0 || j < 0 || j >= ordenados.length) return;
    const outro = ordenados[j];
    reordenarCandidato(c.id, c.ordem, outro.id, outro.ordem).catch(() => undefined);
  };

  const ordenados = [...candidatos].sort((a, b) => a.ordem - b.ordem);

  return (
    <div className="space-y-6">
      <Card className="border-zinc-800 bg-zinc-900/60">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Cadastrar candidato</CardTitle>
          <CardDescription>
            Os candidatos aparecem no painel público imediatamente após o cadastro.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={adicionar} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="cand-nome">Nome *</Label>
              <Input
                id="cand-nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Nome completo"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cand-partido">Partido / coligação</Label>
              <Input
                id="cand-partido"
                value={partido}
                onChange={(e) => setPartido(e.target.value)}
                placeholder="Ex.: Missão por Altávia (PMA)"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cand-numero">Número</Label>
              <Input
                id="cand-numero"
                type="number"
                min={0}
                value={numero}
                onChange={(e) => setNumero(e.target.value)}
                placeholder="15"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cand-slogan">Slogan</Label>
              <Input
                id="cand-slogan"
                value={slogan}
                onChange={(e) => setSlogan(e.target.value)}
                placeholder="Ex.: Altávia em Primeiro"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cand-votos">Votos iniciais</Label>
              <Input
                id="cand-votos"
                type="number"
                min={0}
                value={votosIniciais}
                onChange={(e) => setVotosIniciais(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="cand-cor">Cor</Label>
              <div className="flex items-center gap-2">
                <input
                  id="cand-cor"
                  type="color"
                  value={cor}
                  onChange={(e) => setCor(e.target.value)}
                  className="h-10 w-14 cursor-pointer rounded-md border border-zinc-700 bg-zinc-950 p-1"
                />
                <div className="flex flex-wrap gap-1.5">
                  {CORES_PARTIDO.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-label={`Selecionar cor ${c}`}
                      onClick={() => setCor(c)}
                      className={`h-6 w-6 rounded-full ring-2 transition-transform hover:scale-110 ${
                        cor === c ? "ring-zinc-200" : "ring-transparent"
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>
            </div>
            <div className="sm:col-span-2 lg:col-span-3">
              <Button type="submit" disabled={salvando} className="bg-emerald-600 hover:bg-emerald-500">
                {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Adicionar candidato
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-zinc-800 bg-zinc-900/60">
        <CardHeader>
          <CardTitle className="font-serif text-lg">
            Candidatos ({candidatos.length})
          </CardTitle>
          <CardDescription>Ordenação, edição e exclusão.</CardDescription>
        </CardHeader>
        <CardContent>
          {ordenados.length === 0 ? (
            <p className="py-6 text-center text-sm text-zinc-500">
              Nenhum candidato cadastrado ainda.
            </p>
          ) : (
            <ul className="divide-y divide-zinc-800">
              {ordenados.map((c, i) => (
                <li key={c.id} className="flex items-center gap-3 py-3">
                  <div className="flex flex-col gap-0.5">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-zinc-500"
                      aria-label={`Mover ${c.nome} para cima`}
                      disabled={i === 0}
                      onClick={() => mover(c, -1)}
                    >
                      <ChevronUp className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 text-zinc-500"
                      aria-label={`Mover ${c.nome} para baixo`}
                      disabled={i === ordenados.length - 1}
                      onClick={() => mover(c, 1)}
                    >
                      <ChevronDown className="h-4 w-4" />
                    </Button>
                  </div>
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-xs font-bold text-zinc-950"
                    style={{ backgroundColor: c.cor }}
                    aria-hidden="true"
                  >
                    {c.numero > 0 ? String(c.numero).padStart(2, "0") : "–"}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-zinc-100">{c.nome}</p>
                    <p className="truncate text-xs text-zinc-500">
                      {c.partido || "Sem partido"} · {formatarNumero(c.votos)} votos
                    </p>
                  </div>
                  <Button
                    variant="outline"
                    size="icon"
                    className="border-zinc-700"
                    aria-label={`Editar ${c.nome}`}
                    onClick={() => abrirEdicao(c)}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        className="border-red-900/60 text-red-400 hover:bg-red-950/40 hover:text-red-300"
                        aria-label={`Excluir ${c.nome}`}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Excluir candidato?</AlertDialogTitle>
                        <AlertDialogDescription>
                          <span className="font-semibold">{c.nome}</span> será removido
                          definitivamente da apuração, junto com seus{" "}
                          {formatarNumero(c.votos)} votos.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancelar</AlertDialogCancel>
                        <AlertDialogAction
                          className="bg-red-600 hover:bg-red-500"
                          onClick={() => excluir(c)}
                        >
                          Excluir
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      {/* Diálogo de edição */}
      <Dialog open={editando !== null} onOpenChange={(o) => !o && setEditando(null)}>
        <DialogContent className="border-zinc-800 bg-zinc-900 sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="font-serif">Editar candidato</DialogTitle>
            <DialogDescription>
              Alterações publicadas em tempo real no painel público.
            </DialogDescription>
          </DialogHeader>
          {editando && (
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="ed-nome">Nome</Label>
                <Input
                  id="ed-nome"
                  value={edicao.nome}
                  onChange={(e) => setEdicao((s) => ({ ...s, nome: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ed-partido">Partido</Label>
                <Input
                  id="ed-partido"
                  value={edicao.partido}
                  onChange={(e) => setEdicao((s) => ({ ...s, partido: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ed-numero">Número</Label>
                <Input
                  id="ed-numero"
                  type="number"
                  min={0}
                  value={edicao.numero}
                  onChange={(e) => setEdicao((s) => ({ ...s, numero: e.target.value }))}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="ed-slogan">Slogan</Label>
                <Input
                  id="ed-slogan"
                  value={edicao.slogan}
                  onChange={(e) => setEdicao((s) => ({ ...s, slogan: e.target.value }))}
                />
              </div>
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="ed-cor">Cor</Label>
                <div className="flex items-center gap-2">
                  <input
                    id="ed-cor"
                    type="color"
                    value={edicao.cor}
                    onChange={(e) => setEdicao((s) => ({ ...s, cor: e.target.value }))}
                    className="h-10 w-14 cursor-pointer rounded-md border border-zinc-700 bg-zinc-950 p-1"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {CORES_PARTIDO.map((c) => (
                      <button
                        key={c}
                        type="button"
                        aria-label={`Selecionar cor ${c}`}
                        onClick={() => setEdicao((s) => ({ ...s, cor: c }))}
                        className={`h-6 w-6 rounded-full ring-2 transition-transform hover:scale-110 ${
                          edicao.cor === c ? "ring-zinc-200" : "ring-transparent"
                        }`}
                        style={{ backgroundColor: c }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setEditando(null)}>
              Cancelar
            </Button>
            <Button onClick={salvarEdicao} className="bg-emerald-600 hover:bg-emerald-500">
              <Save className="h-4 w-4" />
              Salvar
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Aba: Eleitores (/voters)                                           */
/* ------------------------------------------------------------------ */

function AbaEleitores({ eleitores }: { eleitores: Eleitor[] }) {
  const { toast } = useToast();
  const [nome, setNome] = useState("");
  const [estado, setEstado] = useState(ESTADOS_ALTAVIA[0]?.nome ?? "Nova Orlands");
  const [faixa, setFaixa] = useState("16-24");
  const [genero, setGenero] = useState("M");
  const [salvando, setSalvando] = useState(false);

  const porGenero = useMemo(() => {
    const m = new Map<string, number>();
    for (const e of eleitores) m.set(e.gender, (m.get(e.gender) ?? 0) + 1);
    return m;
  }, [eleitores]);

  const adicionar = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!nome.trim()) return;
    setSalvando(true);
    try {
      await adicionarEleitor({
        name: nome.trim(),
        state: estado,
        ageGroup: faixa,
        gender: genero,
      });
      toast({
        title: "Eleitor registrado",
        description: `${nome.trim()} foi adicionado ao cadastro nacional (/voters).`,
      });
      setNome("");
    } catch {
      toast({ title: "Falha ao registrar eleitor", variant: "destructive" });
    } finally {
      setSalvando(false);
    }
  };

  const excluir = async (e: Eleitor) => {
    await removerEleitor(e.id);
    toast({ title: "Eleitor removido", description: e.name, variant: "destructive" });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-3 sm:grid-cols-3">
        <Card className="border-zinc-800 bg-zinc-900/60">
          <CardContent className="flex items-center justify-between p-4">
            <div>
              <p className="font-mono text-2xl font-bold text-zinc-50">{eleitores.length}</p>
              <p className="text-xs text-zinc-400">Eleitores registrados</p>
            </div>
            <Users className="h-8 w-8 text-amber-400/70" />
          </CardContent>
        </Card>
        <Card className="border-zinc-800 bg-zinc-900/60 sm:col-span-2">
          <CardContent className="flex flex-wrap items-center gap-3 p-4">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Por gênero
            </span>
            {[...porGenero.entries()].map(([g, n]) => (
              <Badge key={g} variant="outline" className="border-zinc-700 text-zinc-300">
                {g}: {n}
              </Badge>
            ))}
            <span className="ml-auto text-[11px] text-zinc-600">
              Nó <code>/voters</code> · cadastro nacional do TEA
            </span>
          </CardContent>
        </Card>
      </div>

      <Card className="border-zinc-800 bg-zinc-900/60">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Registrar eleitor</CardTitle>
          <CardDescription>
            Grava diretamente no cadastro nacional existente do banco de dados.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={adicionar} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="space-y-2">
              <Label htmlFor="el-nome">Nome *</Label>
              <Input
                id="el-nome"
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Nome do eleitor"
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="el-estado">Estado de Altávia</Label>
              <Select value={estado} onValueChange={setEstado}>
                <SelectTrigger id="el-estado">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ESTADOS_ALTAVIA.map((uf) => (
                    <SelectItem key={uf.nome} value={uf.nome}>
                      {uf.nome} ({uf.sigla})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="el-faixa">Faixa etária</Label>
              <Select value={faixa} onValueChange={setFaixa}>
                <SelectTrigger id="el-faixa">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {FAIXAS_ETARIAS.map((f) => (
                    <SelectItem key={f} value={f}>
                      {f}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="el-genero">Gênero</Label>
              <Select value={genero} onValueChange={setGenero}>
                <SelectTrigger id="el-genero">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {GENEROS.map((g) => (
                    <SelectItem key={g} value={g}>
                      {g}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="sm:col-span-2 lg:col-span-4">
              <Button type="submit" disabled={salvando} className="bg-emerald-600 hover:bg-emerald-500">
                {salvando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
                Registrar eleitor
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-zinc-800 bg-zinc-900/60">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Cadastro nacional ({eleitores.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {eleitores.length === 0 ? (
            <p className="py-6 text-center text-sm text-zinc-500">
              Nenhum eleitor registrado no cadastro nacional.
            </p>
          ) : (
            <div className="max-h-96 overflow-y-auto pr-1 [scrollbar-color:#3f3f46_transparent] [scrollbar-width:thin]">
              <ul className="divide-y divide-zinc-800">
                {[...eleitores]
                  .sort((a, b) => b.createdAt - a.createdAt)
                  .map((e) => (
                    <li key={e.id} className="flex items-center gap-3 py-2.5">
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-zinc-100">{e.name}</p>
                        <p className="text-xs text-zinc-500">
                          {e.state || "—"} · {e.ageGroup || "—"} · {e.gender || "—"} ·{" "}
                          {formatarDataHora(e.createdAt)}
                        </p>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="outline"
                            size="icon"
                            className="border-red-900/60 text-red-400 hover:bg-red-950/40 hover:text-red-300"
                            aria-label={`Remover eleitor ${e.name}`}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Remover eleitor?</AlertDialogTitle>
                            <AlertDialogDescription>
                              <span className="font-semibold">{e.name}</span> será removido do
                              cadastro nacional (/voters).
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancelar</AlertDialogCancel>
                            <AlertDialogAction
                              className="bg-red-600 hover:bg-red-500"
                              onClick={() => excluir(e)}
                            >
                              Remover
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </li>
                  ))}
              </ul>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Aba: Configurações                                                 */
/* ------------------------------------------------------------------ */

function AbaConfiguracoes({ candidatos }: { candidatos: Candidato[] }) {
  const { toast } = useToast();
  const [atual, setAtual] = useState("");
  const [nova, setNova] = useState("");
  const [confirmacao, setConfirmacao] = useState("");

  const salvarSenha = async (e: React.FormEvent) => {
    e.preventDefault();
    const { ok } = await verificarSenha(atual);
    if (!ok) {
      toast({ title: "Senha atual incorreta", variant: "destructive" });
      return;
    }
    if (nova.length < 4) {
      toast({ title: "Senha muito curta", description: "Use ao menos 4 caracteres.", variant: "destructive" });
      return;
    }
    if (nova !== confirmacao) {
      toast({ title: "As senhas não coincidem", variant: "destructive" });
      return;
    }
    await definirSenha(nova);
    setAtual("");
    setNova("");
    setConfirmacao("");
    toast({ title: "Senha alterada", description: "A nova senha já está em vigor." });
  };

  const carregarExemplo = async () => {
    try {
      const snap = await get(ref(db, "apuracao/config/adminSenha"));
      const senha = snap.val() as string | null;
      const exemplo: Record<string, unknown> = {
        eleicao: {
          titulo: "Eleição para Governador-Geral de Altávia – 2027",
          cargo: "Governador-Geral de Altávia",
          status: "apurando",
          totalSecoes: 12,
          secoesApuradas: 8,
          brancos: 3,
          nulos: 5,
          atualizadoEm: Date.now(),
        },
        candidatos: {
          "cand-bia-silva": {
            nome: "Bia Silva",
            partido: "Missão por Altávia (PMA)",
            numero: 15,
            slogan: "Altávia em Primeiro",
            votos: 42,
            cor: "#10b981",
            ordem: 1,
          },
          "cand-ricardo-almeida": {
            nome: "Ricardo Almeida",
            partido: "Partido da Renovação Nacional (PRN)",
            numero: 25,
            slogan: "Uma Altávia para todos",
            votos: 31,
            cor: "#f59e0b",
            ordem: 2,
          },
          "cand-helena-cardoso": {
            nome: "Helena Cardoso",
            partido: "Frente Popular Altaviana (FPA)",
            numero: 40,
            slogan: "Povo e nação, juntos",
            votos: 19,
            cor: "#ef4444",
            ordem: 3,
          },
        },
      };
      if (senha) exemplo.config = { adminSenha: senha };
      await set(ref(db, "apuracao"), exemplo);
      toast({
        title: "Dados de exemplo carregados",
        description: "Eleição de exemplo com 3 candidatos publicada.",
      });
    } catch {
      toast({ title: "Falha ao carregar exemplo", variant: "destructive" });
    }
  };

  const apagarTudo = async () => {
    await apagarApuracao();
    toast({
      title: "Dados da apuração apagados",
      description: "A senha de administrador volta ao padrão.",
      variant: "destructive",
    });
  };

  const zerar = async () => {
    await zerarVotos(candidatos.map((c) => c.id));
    toast({ title: "Votos zerados", description: "Todos os candidatos voltaram a 0 votos." });
  };

  return (
    <div className="space-y-6">
      <Card className="border-zinc-800 bg-zinc-900/60">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-lg">
            <KeyRound className="h-5 w-5 text-amber-400" />
            Senha de administrador
          </CardTitle>
          <CardDescription>
            Senha usada para acessar esta área restrita do TEA.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={salvarSenha} className="grid gap-4 sm:grid-cols-3">
            <div className="space-y-2">
              <Label htmlFor="senha-atual">Senha atual</Label>
              <Input
                id="senha-atual"
                type="password"
                value={atual}
                onChange={(e) => setAtual(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="senha-nova">Nova senha</Label>
              <Input
                id="senha-nova"
                type="password"
                value={nova}
                onChange={(e) => setNova(e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="senha-conf">Confirmar nova senha</Label>
              <Input
                id="senha-conf"
                type="password"
                value={confirmacao}
                onChange={(e) => setConfirmacao(e.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-3">
              <Button type="submit" className="bg-emerald-600 hover:bg-emerald-500">
                <Save className="h-4 w-4" />
                Alterar senha
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      <Card className="border-zinc-800 bg-zinc-900/60">
        <CardHeader>
          <CardTitle className="font-serif text-lg">Dados da apuração</CardTitle>
          <CardDescription>
            Ferramentas para inicializar, limpar e reiniciar a divulgação.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">
            <div>
              <p className="text-sm font-medium text-zinc-200">Carregar dados de exemplo</p>
              <p className="text-xs text-zinc-500">
                Publica a eleição de Governador-Geral 2027 com 3 candidatos fictícios (Bia
                Silva / PMA incluso).
              </p>
            </div>
            <Button
              variant="outline"
              className="border-emerald-800/60 text-emerald-300 hover:bg-emerald-950/40"
              onClick={carregarExemplo}
            >
              <Sparkles className="h-4 w-4" />
              Carregar exemplo
            </Button>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-950/50 p-4">
            <div>
              <p className="text-sm font-medium text-zinc-200">Zerar todos os votos</p>
              <p className="text-xs text-zinc-500">
                Volta os votos de todos os candidatos, brancos, nulos e seções apuradas a zero.
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="outline" className="border-amber-800/60 text-amber-300 hover:bg-amber-950/40">
                  <Eraser className="h-4 w-4" />
                  Zerar votos
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Zerar todos os votos?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Todos os candidatos voltarão a 0 votos e a contagem de seções será
                    reiniciada. Os cadastros de candidatos e eleitores são mantidos.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction
                    className="bg-amber-600 hover:bg-amber-500"
                    onClick={zerar}
                  >
                    Zerar
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-900/40 bg-red-950/10 p-4">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-medium text-red-300">
                <AlertTriangle className="h-4 w-4" />
                Apagar toda a apuração
              </p>
              <p className="text-xs text-red-200/70">
                Remove eleição e candidatos do banco. A senha de administrador volta ao padrão.
                O cadastro de eleitores (/voters) é preservado.
              </p>
            </div>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button variant="destructive">
                  <Trash2 className="h-4 w-4" />
                  Apagar tudo
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Apagar toda a apuração?</AlertDialogTitle>
                  <AlertDialogDescription>
                    Esta ação não pode ser desfeita. A eleição e todos os candidatos serão
                    removidos do Firebase.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>Cancelar</AlertDialogCancel>
                  <AlertDialogAction className="bg-red-600 hover:bg-red-500" onClick={apagarTudo}>
                    Apagar definitivamente
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
