# Dashboard API

API de **coleta e visualização de métricas em série temporal** — cria métricas customizáveis, recebe datapoints via API Key (ideal para automações n8n) e expõe um endpoint de overview com o último valor de cada métrica.

**Demo ao vivo:** https://dashboard-api-x239.onrender.com/api
> Servidor gratuito (Render free tier) — primeira requisição pode levar ~50s para acordar.

## Stack

- NestJS (Node + TypeScript)
- Prisma v6 + PostgreSQL (Neon)
- JWT (access 15min + refresh 7d) + API Key (`x-api-key`)
- class-validator · multi-tenant (cada usuário dono dos seus dados)

## Endpoints

| Recurso | Rotas |
|---------|-------|
| **Auth** | `POST /api/auth/register` · `/login` · `/refresh` · `/logout` · `GET /api/auth/me` |
| **API Keys** | `POST /api/keys` · `GET /api/keys` · `DELETE /api/keys/:id` |
| **Metricas** | `GET/POST /api/metrics` · `GET/PATCH/DELETE /api/metrics/:id` |
| **Overview** | `GET /api/metrics/overview` — último valor de cada métrica |
| **Datapoints** | `POST /api/metrics/:id/datapoints` — ingestão de valor |
| **Serie temporal** | `GET /api/metrics/:id/series?from=&to=` — histórico filtrado por data |

**Fluxo típico com n8n:**
1. Cria a métrica uma vez pelo app (ex: "CPU", "Impressoras Online").
2. Workflow n8n roda a cada 5 minutos, coleta o valor e chama `POST /datapoints` com `x-api-key`.
3. Front faz polling no `GET /overview` a cada 30s para exibir o painel atualizado.

## Como rodar localmente

```bash
# 1. Clone e instale
npm install

# 2. Configure o .env
DATABASE_URL="postgresql://...neon.tech/...?sslmode=require"
JWT_ACCESS_SECRET="..."
JWT_ACCESS_EXPIRES_IN="15m"
JWT_REFRESH_SECRET="..."
JWT_REFRESH_EXPIRES_IN="7d"
PORT=3000

# 3. Migration e start
npx prisma migrate dev
npm run start:dev
# API em http://localhost:3000/api
```

## Automacao n8n

Workflow de coleta: **Schedule (a cada 5 min)** → nó Code simula leituras (CPU %, memória MB, impressoras online) → `POST /api/metrics/:id/datapoints` via `x-api-key` para cada métrica.

## Projeto

Projeto #9 do portfolio de APIs NestJS. Reutiliza o template de autenticacao da `financas-api`.
