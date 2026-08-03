# AGROSENTINELA — MVP

Plataforma de monitoramento agrícola: dashboard de fazendas, sensores simulados
(umidade do solo, temperatura, chuva, pH, nível de água) e alertas automáticos
quando uma leitura sai da faixa ideal.

Este é o **MVP (Fase 1)** do projeto completo descrito no plano original:
cadastro de fazendas, dashboard web e banco de dados real, com dados de
sensores simulados (prontos para depois ligar em sensores ESP32 reais via
a mesma rota de API).

## Stack

- **Backend:** Node.js + Express + Prisma ORM
- **Banco de dados:** PostgreSQL (via Docker Compose)
- **Frontend:** React + TypeScript + Vite + Recharts
- **Simulação:** `node-cron` gera uma leitura nova por minuto para cada sensor,
  e cria alertas automaticamente quando o valor sai da faixa ideal.

## Estrutura

```
agrosentinela/
  docker-compose.yml     # PostgreSQL
  backend/                # API Express + Prisma
  frontend/               # Dashboard React
```

## Como rodar

### 1. Banco de dados

```bash
docker compose up -d
```

Isso sobe um PostgreSQL na porta `5433` (para não conflitar com uma instalação
local na porta padrão 5432).

### 2. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma migrate dev --name init
npm run seed        # cria 4 fazendas de exemplo + histórico simulado
npm run dev          # inicia a API em http://localhost:3333
```

A cada minuto, a API roda automaticamente um ciclo de simulação de sensores.
Se quiser forçar um ciclo manualmente: `npm run simulate`.

### 3. Frontend

Em outro terminal:

```bash
cd frontend
npm install
npm run dev          # abre em http://localhost:5173
```

O Vite já está configurado para redirecionar chamadas `/api` para o backend
em `localhost:3333` (veja `vite.config.ts`).

## Principais endpoints da API

| Método | Rota                          | Descrição                                  |
|--------|-------------------------------|---------------------------------------------|
| GET    | `/api/farms`                  | Lista fazendas com contagem de sensores/alertas |
| POST   | `/api/farms`                  | Cria fazenda (já com 5 sensores padrão)     |
| GET    | `/api/farms/:id`               | Detalhe da fazenda com sensores e alertas   |
| GET    | `/api/sensors/:id/readings`    | Histórico de leituras de um sensor          |
| POST   | `/api/sensors/:id/readings`    | Registra leitura manual (ex: sensor físico real) |
| GET    | `/api/alerts?resolved=false`   | Lista alertas                               |
| PATCH  | `/api/alerts/:id/resolve`      | Marca alerta como resolvido                 |
| GET    | `/api/dashboard/summary`        | KPIs gerais do painel                       |
| GET    | `/api/dashboard/timeseries`     | Série temporal média (ex: umidade do solo)  |

## Próximos passos (Fases seguintes do projeto original)

- **Fase 2:** trocar a simulação por sensores ESP32 reais via MQTT, publicando
  na rota `POST /api/sensors/:id/readings`.
- **Fase 3:** modelo de IA para previsão de irrigação (Python + scikit-learn/
  TensorFlow, rodando como serviço separado consultado pela API) e
  reconhecimento de doenças via imagem/drone.
- App mobile (Flutter ou React Native) consumindo a mesma API.
- Autenticação de usuários (JWT) — hoje o MVP não tem login, para focar na
  validação do modelo de dados e do dashboard primeiro.

## Notas de design

Paleta e tipografia fogem do "verde genérico de agro": fundo verde-solo
profundo, tipografia Fraunces (títulos) + IBM Plex Sans/Mono (corpo e dados),
e o elemento central do painel é uma grade de talhões (inspirada em grades
NDVI de satélite) em vez de um mapa de pins — reforça a ideia de "sentinela"
observando cada talhão individualmente.
