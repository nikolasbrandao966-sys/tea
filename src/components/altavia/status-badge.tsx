import { Badge } from "@/components/ui/badge";
import type { StatusEleicao } from "@/lib/types";
import { Clock, TrendingUp, CheckCircle2 } from "lucide-react";

export function StatusBadge({ status }: { status: StatusEleicao }) {
  if (status === "apurando") {
    return (
      <Badge className="gap-1.5 bg-emerald-950/70 text-emerald-300 border border-emerald-700/60 shadow-[0_0_12px_rgba(16,185,129,0.25)]">
        <span className="relative flex h-2 w-2">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
          <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
        </span>
        Apuração em andamento
      </Badge>
    );
  }
  if (status === "finalizada") {
    return (
      <Badge className="gap-1.5 bg-amber-950/70 text-amber-300 border border-amber-700/60">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Apuração concluída
      </Badge>
    );
  }
  return (
    <Badge className="gap-1.5 bg-zinc-800 text-zinc-300 border border-zinc-700">
      <Clock className="h-3.5 w-3.5" />
      Aguardando início
    </Badge>
  );
}
