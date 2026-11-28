# Apuração de Altávia

Site oficial de divulgação de resultados eleitorais da **República de Altávia**, mantido pelo **Tribunal Eleitoral de Altávia (TEA)**. O painel público apresenta a apuração em tempo real, com dados do **Firebase Realtime Database**.

## Acesso online

| Ambiente | URL |
| --- | --- |
| Painel público | https://nikolasbrandao966-sys.github.io/tea/ |
| Painel administrativo | https://nikolasbrandao966-sys.github.io/tea/admin/ |

> O painel administrativo não tem link no site público — acesse diretamente pela URL.

**Senha padrão do admin:** `TSE@2027` — pode ser alterada na aba *Configurações* do painel (fica salva em `apuracao/config/adminSenha` no banco).

## Funcionalidades

- Apuração em tempo real: votos por candidato, brancos, nulos e seções apuradas
- Mapa de Altávia com eleitores por estado
- Cadastro de candidatos e eleitores, edição rápida de votos
- Zerar votos e apagar toda a apuração (admin)
- Alteração da senha do administrador

## Tecnologias

- [Next.js 16](https://nextjs.org) (App Router) · React 19 · TypeScript
- Tailwind CSS 4 · shadcn/ui · Framer Motion · Recharts
- Firebase Realtime Database (SDK Web)

## Como rodar localmente

```bash
npm install
npm run dev
```

Abra http://localhost:3000 — o painel público está em `/` e o administrativo em `/admin`.

## Implantação — GitHub Pages

- Publicação automática via GitHub Actions (`.github/workflows/deploy.yml`) a cada push na branch `main`
- Build estático: `STATIC_EXPORT=1 NEXT_PUBLIC_BASE_PATH=/tea npm run build` (gera `./out`)
- Alternativa: importar o repositório em https://vercel.com/new (sem variáveis de ambiente)

> A configuração do Firebase fica em `src/lib/firebase.ts`. As chaves web do Firebase são públicas por design; o acesso é controlado pelas regras de segurança do Realtime Database.
