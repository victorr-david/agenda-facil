# AgendaFácil — BackEnd

API REST do AgendaFácil: **Node.js + Express + MongoDB (Mongoose)**, autenticação com **JWT**, validação com **Zod** e documentação com **Swagger**.

Visão geral do projeto, regras de negócio e modelagem: [README principal](../README.md).

## Como rodar

```bash
npm install
cp .env.example .env     # no Windows (cmd): copy .env.example .env
npm run seed             # admin, clientes de teste e serviços de exemplo
npm run dev              # http://localhost:3000
```

- Documentação interativa: **http://localhost:3000/docs** (clique em *Authorize* e cole o token do `/auth/login`)
- Especificação em JSON: http://localhost:3000/docs.json
- Saúde da API: http://localhost:3000/health

É preciso ter um **MongoDB** rodando (local ou Atlas) e ajustar `MONGODB_URI` no `.env`.

| Script | O que faz |
|---|---|
| `npm run dev` | Inicia com recarregamento automático (nodemon) |
| `npm start` | Inicia sem recarregamento |
| `npm run seed` | Cria admin (`admin@agendafacil.com` / `admin123`), clientes (`joao@`, `maria@`, `carlos@email.com` / `cliente123`) e 6 serviços. Não duplica se rodar de novo |

## Estrutura

```
src/
├── app.js                       Express: helmet, CORS, JSON, logs, rotas, Swagger, erros
├── server.js                    conecta no MongoDB e sobe o servidor
├── seed.js                      dados iniciais
├── config/
│   ├── env.js                   lê e valida o .env
│   └── db.js                    conexão Mongoose
├── models/                      Usuario, Servico, Agendamento (+ transform: _id → id, sem senha)
├── validators/                  schemas Zod (body, query e params de cada rota)
├── middlewares/
│   ├── auth.js                  autenticar, autenticarOpcional, autorizar(perfil)
│   ├── validar.js               aplica os schemas Zod
│   └── errorHandler.js          resposta padrão { erro, detalhes }
├── services/agendamentoRules.js conflito de horário, expediente, antecedência, grade de horários
├── controllers/                 auth, servico, agendamento
├── routes/                      /auth, /servicos, /agendamentos (montadas em /api/v1)
├── docs/openapi.js              especificação OpenAPI 3
└── utils/                       AppError, asyncHandler, datas com fuso, paginação
```

**Fluxo de uma requisição:** rota → `autenticar`/`autorizar` → `validar` (Zod) → controller → regras (`services`) → model → resposta JSON. Qualquer erro cai no `errorHandler`, que sempre responde `{ erro, detalhes }` com o código HTTP certo.

## Endpoints

| Método | Rota | Acesso |
|---|---|---|
| POST | `/api/v1/auth/register` | Público |
| POST | `/api/v1/auth/login` | Público |
| GET | `/api/v1/auth/me` | Logado |
| GET | `/api/v1/servicos` · `/api/v1/servicos/:id` | Público (admin vê inativos) |
| POST · PUT · DELETE | `/api/v1/servicos` · `/api/v1/servicos/:id` | Admin |
| GET | `/api/v1/agendamentos` | Logado (cliente vê só os seus) |
| GET | `/api/v1/agendamentos/horarios?data=AAAA-MM-DD&servicoId=` | Logado |
| GET · PUT · DELETE | `/api/v1/agendamentos/:id` | Dono ou admin |
| POST | `/api/v1/agendamentos` | Logado |
| PUT | `/api/v1/agendamentos/:id/status` | Admin |

Exemplo:
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"joao@email.com","senha":"cliente123"}'
```

## Variáveis de ambiente

Veja `.env.example`. O arquivo `.env` **não deve ser enviado ao GitHub** (já está no `.gitignore` da raiz). Em produção, troque `JWT_SECRET` por um valor longo e aleatório e use uma `MONGODB_URI` própria.
