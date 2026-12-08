# AgendaFácil

Sistema web de **agendamento online para barbearias e salões**. O cliente escolhe o serviço, vê os horários livres e marca o atendimento sem precisar trocar mensagens. O estabelecimento acompanha a agenda do dia e gerencia os serviços oferecidos.

> **Front-end:** React 19 + Vite + React Router (`agenda-facil FrontEnd`)
> **Back-end:** API REST em Node.js + Express + MongoDB (`agenda-facil BackEnd`)
> Os dois estão integrados: todas as telas leem e gravam dados reais na API.

---

## Sumário

1. [Identificação](#1-identificação)
2. [Escopo](#2-escopo)
3. [Arquitetura e organização do repositório](#3-arquitetura-e-organização-do-repositório)
4. [Modelagem de dados](#4-modelagem-de-dados)
5. [Regras de negócio](#5-regras-de-negócio)
6. [API REST (back-end)](#6-api-rest-back-end)
7. [Front-end](#7-front-end)
8. [Como executar](#8-como-executar)
9. [Histórico de desenvolvimento](#9-histórico-de-desenvolvimento)

---

## 1. Identificação

| Item | Descrição |
|---|---|
| **Projeto** | AgendaFácil |
| **Disciplina** | Criar Serviços Web com REST |
| **Tipo** | Aplicação web (SPA) + API REST |
| **Front-end** | React 19, Vite, React Router, Axios |
| **Back-end** | Node.js 18+, Express 4, MongoDB (Mongoose 8), JWT, Zod, Swagger |

### Integrantes

A Fase 2 foi dividida em blocos de passos feitos por quem estava disponível; a autoria de cada parte está nos commits e Pull Requests do GitHub.

| Nome completo | E-mail | Papel na Fase 1 (front-end) |
|---|---|---|
| Gabriel Barbosa Claudino | gabrielbarbosabusinesscg@gmail.com | **Líder técnico · Arquitetura e rotas.** Estrutura do projeto, React Router, `RotaPrivada`, `AuthContext`, `Layout` e `Navbar`. |
| João Lucas Pereira Guimarães | joaolucaspg0701@gmail.com | **Autenticação.** Telas de Login e Cadastro, validações e componentes de formulário. |
| Lucas Emanuel Souza Figueiredo | lfigueiredo2222@gmail.com | **Catálogo e agendamento.** Catálogo com filtros e paginação, card de serviço e formulário de agendamento. |
| Maria Clara Araujo Fernandes | mariaclaraaf70@gmail.com | **Área do cliente e UX.** "Meus agendamentos", estados de interface e identidade visual. |
| Victor David Inocencio Soares | victordavidis74@gmail.com | **Área administrativa e dados.** Painel do admin, gestão de serviços, API simulada e cliente HTTP. |

---

## 2. Escopo

### Problema
Barbearias e salões de pequeno porte normalmente marcam horários por WhatsApp, telefone ou caderno. Isso gera **troca de mensagens demorada**, **horários marcados em duplicidade**, **esquecimentos** e nenhuma visão organizada da agenda do dia.

### Solução
O AgendaFácil centraliza a agenda em um site:
- o **cliente** vê os serviços (preço e duração), escolhe a data e um **horário livre calculado pelo servidor**, e acompanha, reagenda ou cancela seus agendamentos;
- o **estabelecimento (admin)** vê a agenda do dia, confirma, conclui ou cancela atendimentos e cadastra/edita/desativa os serviços.

### Público-alvo e contexto de uso
- **Clientes** que querem marcar horário pelo celular ou computador, a qualquer hora (layout responsivo, fluxo de 3 passos: serviço → data → horário).
- **Donos e funcionários** de estabelecimentos pequenos, que usam o painel no balcão ao longo do dia.

### Funcionalidades
| Perfil | Funcionalidade |
|---|---|
| Visitante | Ver catálogo com busca e filtro por preço; criar conta; entrar |
| Cliente | Novo agendamento com horários livres; "Meus agendamentos" com filtro por status; reagendar; cancelar (até 2 h antes) |
| Admin | Painel com agenda por data e status, contadores, confirmar/concluir/cancelar; CRUD de serviços com ativar/desativar |

**Fora do escopo:** pagamento online, notificações por e-mail/WhatsApp, vários profissionais com agendas separadas.

---

## 3. Arquitetura e organização do repositório

```mermaid
flowchart LR
    U[Navegador] -->|React SPA| F[agenda-facil FrontEnd<br/>Vite :5173]
    F -->|HTTP /api/v1 + JWT<br/>proxy do Vite| B[agenda-facil BackEnd<br/>Express :3000]
    B -->|Mongoose| M[(MongoDB)]
    B -.->|/docs| S[Swagger UI]
```

O front nunca acessa o banco: ele chama a API REST, que valida os dados, aplica as regras de negócio e grava no MongoDB. O token JWT recebido no login vai no cabeçalho `Authorization: Bearer <token>` de cada requisição.

```
agenda-facil/
├── agenda-facil BackEnd/        API REST (Node.js + Express + MongoDB)
│   ├── src/
│   │   ├── config/              variáveis de ambiente e conexão com o banco
│   │   ├── models/              Usuario, Servico, Agendamento (Mongoose)
│   │   ├── validators/          schemas Zod de cada rota
│   │   ├── middlewares/         autenticação JWT, validação, tratamento de erros
│   │   ├── services/            regras de agendamento (conflito, expediente, horários livres)
│   │   ├── controllers/         lógica de cada recurso
│   │   ├── routes/              rotas /auth, /servicos, /agendamentos
│   │   ├── docs/openapi.js      especificação Swagger
│   │   ├── utils/               erros, datas com fuso, paginação
│   │   ├── app.js               configuração do Express
│   │   ├── server.js            inicialização
│   │   └── seed.js              cria admin, clientes e serviços de exemplo
│   ├── .env.example
│   └── README.md
├── agenda-facil FrontEnd/       aplicação React
│   ├── src/
│   │   ├── components/          componentes reutilizáveis (formulário, estados, card, navbar...)
│   │   ├── context/             AuthContext (sessão do usuário)
│   │   ├── pages/               uma página por rota
│   │   ├── routes/              RotaPrivada (proteção por login/perfil)
│   │   ├── services/            api.js (Axios) e agendaApi.js (funções de cada endpoint)
│   │   └── utils/               formatação de preço, data, status e fuso
│   ├── docs/telas/              capturas de tela
│   ├── .env.example
│   └── README.md
├── .gitignore                   ignora node_modules, .env e builds em todo o repositório
└── README.md                    este arquivo
```

Detalhes de cada parte: [README do BackEnd](./agenda-facil%20BackEnd/README.md) · [README do FrontEnd](./agenda-facil%20FrontEnd/README.md).

---

## 4. Modelagem de dados

```mermaid
erDiagram
    USUARIO ||--o{ AGENDAMENTO : "faz"
    SERVICO ||--o{ AGENDAMENTO : "é reservado em"

    USUARIO {
        ObjectId _id PK
        string nome
        string email UK "minúsculo"
        string senha "hash bcrypt, nunca retornado"
        string telefone "só dígitos"
        string perfil "cliente | admin"
        Date createdAt
        Date updatedAt
    }

    SERVICO {
        ObjectId _id PK
        string nome UK "sem diferenciar maiúsculas"
        string descricao
        number preco "> 0"
        number duracaoMinutos "5 a 480"
        boolean ativo
        Date createdAt
        Date updatedAt
    }

    AGENDAMENTO {
        ObjectId _id PK
        ObjectId cliente FK "-> USUARIO"
        ObjectId servico FK "-> SERVICO"
        Date dataHoraInicio
        Date dataHoraFim "início + duração do serviço"
        string status "pendente | confirmado | concluido | cancelado"
        string observacoes "até 300 caracteres"
        Date createdAt
        Date updatedAt
    }
```

**Usuário (1) ⟷ (N) Agendamento (N) ⟷ (1) Serviço**

| Relação | Cardinalidade | Explicação |
|---|---|---|
| Usuário → Agendamento | 1 : N | Um cliente pode ter vários agendamentos; cada agendamento pertence a um cliente (`agendamento.cliente`). |
| Serviço → Agendamento | 1 : N | Um serviço pode ser reservado várias vezes; cada agendamento é de um serviço (`agendamento.servico`). |

Mudança em relação à Fase 1: no mock, o agendamento guardava `data` e `hora` como texto. No banco ele guarda **`dataHoraInicio` e `dataHoraFim` como datas reais**, o que permite verificar sobreposição de horários com uma consulta. O front converte para `data` (AAAA-MM-DD) e `hora` (HH:MM) no fuso do estabelecimento (`-03:00`) para exibir.

Exemplo de agendamento devolvido pela API (com `cliente` e `servico` populados):
```json
{
  "id": "6750c1f2a1b2c3d4e5f60718",
  "cliente": { "id": "6750c0aaa1b2c3d4e5f60701", "nome": "Carlos Lima", "email": "carlos@email.com", "telefone": "83966663333" },
  "servico": { "id": "6750c0bba1b2c3d4e5f60702", "nome": "Corte + barba", "preco": 55, "duracaoMinutos": 60 },
  "dataHoraInicio": "2026-12-10T13:30:00.000Z",
  "dataHoraFim": "2026-12-10T14:30:00.000Z",
  "status": "confirmado",
  "observacoes": "Barba mais curta"
}
```

---

## 5. Regras de negócio

Todas as regras são garantidas **no servidor**. O front repete algumas só para avisar o usuário mais cedo.

| # | Regra | Resposta da API quando violada |
|---|---|---|
| 1 | **E-mail único** por conta | 409 `E-mail já cadastrado` |
| 2 | Todo cadastro público é **cliente**; o admin é criado pelo `npm run seed` | — |
| 3 | **Nome de serviço único** (sem diferenciar maiúsculas) e **preço > 0** | 409 `Já existe um serviço com esse nome` / 400 `Dados inválidos` |
| 4 | **Expediente** das 09:00 às 18:00 (configurável); o serviço precisa **terminar** até o fim do expediente | 400 `Horário fora do expediente` |
| 5 | **Sem conflito:** o intervalo `[início, início + duração)` não pode se sobrepor a nenhum agendamento não cancelado. Cancelados liberam o horário | 409 `Horário indisponível` |
| 6 | **Sem horários passados:** a data/hora precisa estar no futuro | 400 `Horário inválido` |
| 7 | **Fluxo de status:** `pendente → confirmado → concluido`; `pendente` ou `confirmado → cancelado`. Concluído e cancelado são finais | 400 `Transição de status inválida` |
| 8 | **Quem muda o status:** o admin confirma, conclui e cancela; o cliente só **cancela** os próprios, com **no mínimo 2 h de antecedência** | 403 / 400 `Antecedência insuficiente` |
| 9 | **Reagendar:** só o dono (ou admin), só se pendente/confirmado, com 2 h de antecedência; ao reagendar o status **volta para pendente** | 403 / 400 |
| 10 | **Serviço com agendamentos futuros não pode ser excluído**, só **desativado** (`ativo: false`) | 409 `Serviço possui agendamentos futuros` |
| 11 | Cliente só vê **os próprios** agendamentos; visitantes e clientes só veem **serviços ativos** | 403 / 404 |
| 12 | Senhas guardadas com **hash bcrypt**; o token **JWT expira em 1 dia** | 401 `Token inválido ou expirado` |

Os horários exibidos para escolha são gerados pelo servidor (`GET /agendamentos/horarios`) de 30 em 30 minutos (`INTERVALO_MINUTOS`), já marcando como ocupados os que conflitam ou já passaram.

---

## 6. API REST (back-end)

Base: `http://localhost:3000/api/v1` · Documentação interativa: **http://localhost:3000/docs** (Swagger)

| Método | Rota | Acesso | Descrição |
|---|---|---|---|
| POST | `/auth/register` | Público | Cria conta de cliente |
| POST | `/auth/login` | Público | Retorna `{ token, usuario }` |
| GET | `/auth/me` | Logado | Dados do usuário do token |
| GET | `/servicos` | Público* | Lista com filtros `nome`, `precoMin`, `precoMax`, `ativo`, `page`, `limit` |
| GET | `/servicos/:id` | Público* | Detalhe do serviço |
| POST | `/servicos` | Admin | Cria serviço |
| PUT | `/servicos/:id` | Admin | Atualiza serviço (inclui ativar/desativar) |
| DELETE | `/servicos/:id` | Admin | Exclui (bloqueado se houver agendamentos futuros) |
| GET | `/agendamentos` | Logado | Lista (cliente: os seus; admin: todos) com filtros `data`, `status`, `servicoId`, `clienteId`, `page`, `limit` |
| GET | `/agendamentos/horarios` | Logado | Grade de horários livres/ocupados de um dia (`data`, `servicoId`, `ignorarId`) |
| GET | `/agendamentos/:id` | Dono ou admin | Detalhe |
| POST | `/agendamentos` | Logado | Cria agendamento (`servicoId`, `dataHoraInicio` ISO com fuso, `observacoes`) |
| PUT | `/agendamentos/:id` | Dono ou admin | Reagenda / altera observações |
| PUT | `/agendamentos/:id/status` | Admin | Confirma, conclui ou cancela |
| DELETE | `/agendamentos/:id` | Dono ou admin | Cancela (o registro é mantido com status `cancelado`) |
| GET | `/health` | Público | Verifica se a API está no ar |

\* Se quem chama for admin, também aparecem os serviços inativos.

**Formato padrão:**
- Listas: `{ "data": [...], "paginacao": { "page": 1, "limit": 10, "total": 23, "totalPages": 3 } }`
- Erros: `{ "erro": "Horário indisponível", "detalhes": ["Já existe agendamento entre 14:00 e 14:30"] }`

Códigos usados: 200, 201, 400 (dados/regra inválida), 401 (sem login ou token inválido), 403 (sem permissão), 404, 409 (conflito/duplicado), 500.

---

## 7. Front-end

### Rotas (React Router)

| Rota | Página | Acesso | Descrição |
|---|---|---|---|
| `/` | `Home.jsx` | Público | Boas-vindas e atalhos conforme o perfil |
| `/login` | `Login.jsx` | Público | Entrar; volta para a página que o usuário tentou abrir |
| `/cadastro` | `Cadastro.jsx` | Público | Criar conta de cliente |
| `/servicos` | `Servicos.jsx` | Público | Catálogo com busca, filtro de preço e paginação |
| `/agendamentos` | `Agendamentos.jsx` | Logado | "Meus agendamentos": filtro por status, cancelar e reagendar |
| `/agendamentos/novo` | `AgendamentoForm.jsx` | Logado | Novo agendamento (aceita `?servico=ID`) |
| `/agendamentos/:id/editar` | `AgendamentoForm.jsx` | Logado (dono) | Reagendar |
| `/admin/painel` | `PainelAdmin.jsx` | Admin | Agenda por data e status, contadores e ações |
| `/admin/servicos` | `GerenciarServicos.jsx` | Admin | Editar, ativar/desativar e remover serviços |
| `/admin/servicos/novo` | `ServicoForm.jsx` | Admin | Cadastrar serviço |
| `/admin/servicos/:id/editar` | `ServicoForm.jsx` | Admin | Editar serviço |
| `*` | `NaoEncontrada.jsx` | Público | Página 404 |

### Como o front fala com a API
- `src/services/api.js`: instância do Axios com `baseURL` `/api/v1`, envio automático do token JWT e tradução dos erros `{ erro, detalhes }` em mensagens. Em respostas 401 de rotas autenticadas, limpa a sessão e leva para `/login`.
- `src/services/agendaApi.js`: uma função por operação (`login`, `listarServicos`, `listarHorarios`, `criarAgendamento`...). Mantém os mesmos nomes e formatos da API simulada da Fase 1, por isso as telas mudaram só o `import`.
- `src/context/AuthContext.jsx`: guarda token e usuário no `localStorage` e confere a sessão com `GET /auth/me` ao abrir o site.
- `vite.config.js`: proxy que encaminha `/api` para `http://localhost:3000` em desenvolvimento (sem problemas de CORS).

### Telas

| | |
|---|---|
| ![Login](./agenda-facil%20FrontEnd/docs/telas/01-login.png) | ![Catálogo](./agenda-facil%20FrontEnd/docs/telas/06-servicos.png) |
| ![Novo agendamento](./agenda-facil%20FrontEnd/docs/telas/09-novo-agendamento.png) | ![Meus agendamentos](./agenda-facil%20FrontEnd/docs/telas/10-meus-agendamentos.png) |
| ![Painel admin](./agenda-facil%20FrontEnd/docs/telas/12-painel-admin.png) | ![Gerenciar serviços](./agenda-facil%20FrontEnd/docs/telas/13-gerenciar-servicos.png) |

Todas as telas, validações e estados de interface (carregando, erro, vazio, sucesso) estão no [README do FrontEnd](./agenda-facil%20FrontEnd/README.md).

---

## 8. Como executar

### Pré-requisitos
- **Node.js 18 ou superior**
- **MongoDB** rodando localmente (`mongodb://127.0.0.1:27017`) **ou** uma URL do MongoDB Atlas

### 1) Back-end
```bash
cd "agenda-facil BackEnd"
npm install
cp .env.example .env        # no Windows (cmd): copy .env.example .env
npm run seed                # cria admin, clientes e serviços de exemplo
npm run dev                 # API em http://localhost:3000  ·  Swagger em http://localhost:3000/docs
```

### 2) Front-end (em outro terminal)
```bash
cd "agenda-facil FrontEnd"
npm install
npm run dev                 # http://localhost:5173
```

### Usuários de teste (criados pelo seed)
| Perfil | E-mail | Senha |
|---|---|---|
| Admin | admin@agendafacil.com | admin123 |
| Cliente | joao@email.com | cliente123 |
| Cliente | maria@email.com | cliente123 |
| Cliente | carlos@email.com | cliente123 |

### Variáveis de ambiente
Os arquivos `.env` **não vão para o GitHub** (estão no `.gitignore`). Cada um cria o seu a partir do `.env.example`.

| Back-end (`agenda-facil BackEnd/.env`) | Padrão | Para quê |
|---|---|---|
| `PORT` | 3000 | Porta da API |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/agendafacil` | Conexão com o banco |
| `JWT_SECRET` | — | Segredo do token (use um valor longo e aleatório) |
| `JWT_EXPIRES_IN` | 1d | Validade do token |
| `CORS_ORIGIN` | `http://localhost:5173` | Origens liberadas |
| `TZ_OFFSET` | -03:00 | Fuso do estabelecimento |
| `EXPEDIENTE_INICIO` / `EXPEDIENTE_FIM` | 9 / 18 | Horário de funcionamento |
| `INTERVALO_MINUTOS` | 30 | Espaço entre os horários da grade |
| `ANTECEDENCIA_CANCELAMENTO_HORAS` | 2 | Antecedência mínima para o cliente cancelar/reagendar |
| `ADMIN_NOME` / `ADMIN_EMAIL` / `ADMIN_SENHA` | — | Admin criado pelo seed |

| Front-end (`agenda-facil FrontEnd/.env`, opcional) | Padrão | Para quê |
|---|---|---|
| `VITE_BACKEND_URL` | `http://localhost:3000` | Destino do proxy do Vite |
| `VITE_API_URL` | `/api/v1` | URL completa da API (produção) |
| `VITE_TZ_OFFSET` | -03:00 | Fuso usado para exibir data/hora |

### Outros comandos
| Onde | Comando | O que faz |
|---|---|---|
| BackEnd | `npm start` | Inicia a API sem recarregamento automático |
| FrontEnd | `npm run build` | Gera a versão de produção em `dist/` |
| FrontEnd | `npm run lint` | Verifica o código com ESLint |

---

## 9. Histórico de desenvolvimento

O projeto foi feito em duas fases, sempre com **uma branch por funcionalidade** e **Pull Request para a `main`**.

**Convenções**
- Branches: `feature/...` (funcionalidade), `docs/...` (documentação), `chore/...` (estrutura/configuração), `refactor/...` (melhoria sem mudar comportamento).
- Commits no padrão *Conventional Commits*: `feat:`, `fix:`, `docs:`, `style:`, `chore:`, `refactor:`.
- Ninguém faz commit direto na `main`: tudo entra por PR.

**Fase 1 · Front-end com API simulada** (PRs #1 a #14)
Identidade visual → dados e API simulada → componentes de estado → autenticação e rota privada → layout e rotas → componentes de formulário → login → cadastro → card e paginação → catálogo → novo agendamento → meus agendamentos → área administrativa → documentação.

**Fase 2 · Back-end e integração** (15 Pull Requests, um por passo, organizados em 5 blocos de 3 passos)

| Passo | Branch | Entrega |
|---|---|---|
| 1 | `chore/estrutura-monorepo` | Separa o repositório em `agenda-facil FrontEnd` e `agenda-facil BackEnd` |
| 2 | `feature/backend-estrutura` | Projeto Express, configuração por `.env`, tratamento de erros |
| 3 | `feature/backend-modelos` | Modelos Mongoose e seed |
| 4 | `feature/backend-autenticacao` | Cadastro, login JWT, perfis e proteção de rotas |
| 5 | `feature/backend-servicos` | CRUD de serviços com filtros, paginação e regras |
| 6 | `feature/backend-agendamentos` | Agendamentos com conflito, expediente e status |
| 7 | `feature/backend-horarios-livres` | Rota de horários livres |
| 8 | `docs/backend-swagger` | Documentação Swagger |
| 9 | `feature/front-cliente-http` | Axios, proxy do Vite e funções de acesso à API |
| 10 | `feature/front-integracao-autenticacao` | Login, cadastro e sessão reais |
| 11 | `feature/front-integracao-catalogo-agendamento` | Catálogo e agendamento reais |
| 12 | `feature/front-integracao-meus-agendamentos` | "Meus agendamentos" real |
| 13 | `feature/front-integracao-area-admin` | Painel e gestão de serviços reais |
| 14 | `refactor/remove-api-simulada` | Remove `mockApi.js` e os dados fictícios |
| 15 | `docs/readme-final` | Este README |
