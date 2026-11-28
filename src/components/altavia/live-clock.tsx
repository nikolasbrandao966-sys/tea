"use client";

import { useEffect, useState } from "react";

export function LiveClock() {
  const [agora, setAgora] = useState<Date | null>(null);

  useEffect(() => {
    const tick = () => setAgora(new Date());
    const imediato = setTimeout(tick, 0);
    const t = setInterval(tick, 1000);
    return () => {
      clearTimeout(imediato);
      clearInterval(t);
    };
  }, []);

  return (
    <span suppressHydrationWarning>
      {agora
        ? agora.toLocaleTimeString("pt-BR", {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
          })
        : "--:--:--"}
    </span>
  );
}
