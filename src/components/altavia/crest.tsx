export function Crest({ className = "h-12 w-12" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 56"
      className={className}
      role="img"
      aria-label="Brasão de Armas da República de Altávia"
    >
      {/* Escudo */}
      <path
        d="M24 2 L44 8 V28 C44 42 34 50 24 54 C14 50 4 42 4 28 V8 Z"
        fill="#052e22"
        stroke="#d4a017"
        strokeWidth="2.5"
      />
      <path
        d="M24 6.5 L40 11.5 V28 C40 39.5 32 46.5 24 50 C16 46.5 8 39.5 8 28 V11.5 Z"
        fill="none"
        stroke="#d4a017"
        strokeWidth="1"
        opacity="0.6"
      />
      {/* Estrela */}
      <path
        d="M24 9.5 l1.6 3.2 3.5.5-2.5 2.5.6 3.5L24 17.5l-3.2 1.7.6-3.5-2.5-2.5 3.5-.5 Z"
        fill="#f5c542"
      />
      {/* Montanhas (Altávia — terra das alturas) */}
      <path d="M9 40 L18 26 L23.5 33.5 L29 22.5 L39 40 Z" fill="#0e9f6e" />
      <path d="M18 26 L23.5 33.5 L26 30.2 L21.5 26 Z" fill="#064e3b" />
      <path
        d="M29 22.5 L34.5 30.4 L37 27.2 L39 40 L26 40 Z"
        fill="#06c28d"
        opacity="0.45"
      />
      {/* Linha de base */}
      <rect x="9" y="41" width="30" height="2" rx="1" fill="#f5c542" opacity="0.85" />
    </svg>
  );
}
