# AgendaFácil — FrontEnd

Aplicação **React 19 + Vite + React Router** do AgendaFácil, integrada à API REST da pasta `agenda-facil BackEnd`.

Visão geral do projeto, regras de negócio e modelagem: [README principal](../README.md).

## Como rodar

O back-end precisa estar rodando antes (veja o [README do BackEnd](../agenda-facil%20BackEnd/README.md)).

```bash
npm install
npm run dev        # http://localhost:5173
```

O Vite encaminha tudo que começa com `/api` para `http://localhost:3000` (proxy em `vite.config.js`). Para mudar o endereço, copie `.env.example` para `.env` e ajuste `VITE_BACKEND_URL`.

| Perfil | E-mail | Senha |
|---|---|---|
| Admin | admin@agendafacil.com | admin123 |
| Cliente | joao@email.com | cliente123 |

(criados pelo `npm run seed` do back-end; também dá para criar conta em **Criar conta**)

Outros comandos: `npm run build` (gera `dist/`), `npm run preview` (serve o build, também com proxy), `npm run lint`.

**Demonstrar o estado de erro:** pare o back-end (Ctrl+C no terminal da API) e recarregue uma lista. Aparece a mensagem de erro com o botão **Tentar novamente**; ao subir a API de novo, o botão volta a carregar os dados.

## Estrutura de pastas

```
agenda-facil FrontEnd/
├── public/favicon.png
├── docs/telas/                capturas de tela usadas neste README
├── src/
│   ├── components/            CampoFormulario, CampoSenha, Carregando, Layout, LayoutAutenticacao,
│   │                          Logo, MensagemErro, MensagemSucesso, Navbar, Paginacao, SeloStatus, ServicoCard
│   ├── context/AuthContext.jsx    sessão (token + usuário) e validação com GET /auth/me
│   ├── images/logoAgendaFacil.png
│   ├── pages/                 Home, Login, Cadastro, Servicos, AgendamentoForm, Agendamentos,
│   │                          PainelAdmin, GerenciarServicos, ServicoForm, NaoEncontrada
│   ├── routes/RotaPrivada.jsx proteção por login e perfil
│   ├── services/
│   │   ├── api.js             Axios: baseURL, token JWT, mensagens de erro, 401 → login
│   │   └── agendaApi.js       uma função por operação da API
│   ├── utils/formatacao.js    status, preço, datas e conversão de data/hora com fuso
│   ├── App.jsx · main.jsx · index.css · App.css
├── .env.example
├── eslint.config.js
├── index.html
├── package.json
└── vite.config.js             plugin React + proxy /api → back-end
```

## Integração com a API

Na Fase 1 as telas usavam `services/mockApi.js` (dados no `localStorage`). Na Fase 2 ele foi substituído por `services/agendaApi.js`, que tem **as mesmas funções e o mesmo formato de retorno**, mas chama o back-end de verdade:

| Função | Endpoint |
|---|---|
| `login`, `cadastrar`, `usuarioLogado` | `POST /auth/login`, `POST /auth/register` (+ login), `GET /auth/me` |
| `listarServicos`, `buscarServico` | `GET /servicos`, `GET /servicos/:id` |
| `criarServico`, `atualizarServico`, `removerServico` | `POST /servicos`, `PUT /servicos/:id`, `DELETE /servicos/:id` |
| `listarHorarios` | `GET /agendamentos/horarios` |
| `listarMeusAgendamentos`, `listarAgendamentos`, `buscarAgendamento` | `GET /agendamentos`, `GET /agendamentos/:id` |
| `criarAgendamento`, `reagendar` | `POST /agendamentos`, `PUT /agendamentos/:id` |
| `alterarStatus` | `PUT /agendamentos/:id/status` (admin) ou `DELETE /agendamentos/:id` (cancelar) |

O back-end guarda `dataHoraInicio`/`dataHoraFim`. O `agendaApi.js` converte para `data` e `hora` no fuso do estabelecimento (`-03:00`), que é o formato que as telas já usavam.

## Mapeamento de Rotas (React Router)

| Rota | Página (`src/pages`) | Acesso | Descrição |
|---|---|---|---|
| `/` | `Home.jsx` | Público | Boas-vindas e atalhos conforme o perfil |
| `/login` | `Login.jsx` | Público | Entrar na conta; volta para a página que o usuário tentou abrir |
| `/cadastro` | `Cadastro.jsx` | Público | Criar conta de cliente |
| `/servicos` | `Servicos.jsx` | Público | Catálogo com busca, filtro de preço e paginação |
| `/agendamentos` | `Agendamentos.jsx` | Logado | "Meus agendamentos" com filtro por status, cancelar e reagendar |
| `/agendamentos/novo` | `AgendamentoForm.jsx` | Logado | Novo agendamento (aceita `?servico=ID` para vir com o serviço escolhido) |
| `/agendamentos/:id/editar` | `AgendamentoForm.jsx` | Logado (dono) | Reagendar: trocar serviço, data e horário |
| `/admin/painel` | `PainelAdmin.jsx` | Admin | Agenda do dia com filtros por data e status, contadores e ações |
| `/admin/servicos` | `GerenciarServicos.jsx` | Admin | Tabela de serviços: editar, ativar/desativar, remover |
| `/admin/servicos/novo` | `ServicoForm.jsx` | Admin | Cadastrar serviço |
| `/admin/servicos/:id/editar` | `ServicoForm.jsx` | Admin | Editar serviço |
| `*` | `NaoEncontrada.jsx` | Público | Página 404 |

**Proteção:** as rotas "Logado" e "Admin" ficam dentro de `<RotaPrivada />`. Sem login → redireciona para `/login` guardando a rota de origem; logado sem o perfil exigido → redireciona para `/servicos`.

## Telas

Capturas da aplicação rodando (pasta `docs/telas/`).

**Login**
![Tela de login](docs/telas/01-login.png)

**Cadastro (com validação)**
![Tela de cadastro com erros de validação](docs/telas/04-cadastro-validacao.png)

**Listagem de serviços com filtros**
![Catálogo de serviços](docs/telas/06-servicos.png)

**Formulário de novo agendamento**
![Novo agendamento](docs/telas/09-novo-agendamento.png)

**Meus agendamentos (cliente)**
![Meus agendamentos](docs/telas/10-meus-agendamentos.png)

**Reagendar (edição de agendamento)**
![Reagendar](docs/telas/11-reagendar.png)

**Painel do administrador (dashboard com filtros)**
![Painel admin](docs/telas/12-painel-admin.png)

**Gerenciar serviços (listagem admin)**
![Gerenciar serviços](docs/telas/13-gerenciar-servicos.png)

**Cadastro / edição de serviço**
![Novo serviço com validação](docs/telas/14-servico-validacao.png)
![Editar serviço](docs/telas/16-editar-servico.png)

**Página não encontrada (404)**
![404](docs/telas/17-nao-encontrada.png)

---

## UX & Estados da Interface

### Validações nos formulários
Todos os formulários usam `noValidate` e validam no `handleSubmit` **antes** de chamar a API. O erro aparece **logo abaixo do campo**, em vermelho, com a borda do campo destacada (`aria-invalid` + `aria-describedby` para leitores de tela). Ao corrigir o campo a mensagem some.

| Formulário | Campo | Regra | Mensagem |
|---|---|---|---|
| Login | E-mail | obrigatório | "Informe seu e-mail" |
| | | formato `nome@dominio.com` | "Digite um e-mail válido" |
| | Senha | obrigatória | "Informe a senha" |
| | | mínimo 6 caracteres | "A senha deve ter no mínimo 6 caracteres" |
| Cadastro | Nome | obrigatório | "Informe seu nome completo" |
| | | nome e sobrenome | "Digite nome e sobrenome" |
| | E-mail | obrigatório / formato | "Informe seu e-mail" / "Digite um e-mail válido" |
| | Telefone | obrigatório | "Informe seu telefone com DDD" |
| | | 10 ou 11 dígitos | "Digite o telefone com DDD, ex.: (83) 99999-9999" |
| | Senha | obrigatória / mínimo 6 | "Informe uma senha" / "A senha deve ter no mínimo 6 caracteres" |
| Agendamento | Serviço | obrigatório | "Selecione um serviço" |
| | Data | obrigatória / não pode ser passada | "Escolha uma data" / "Escolha uma data a partir de hoje" |
| | Horário | obrigatório | "Escolha um horário livre" |
| | Observações | até 200 caracteres (contador ao vivo) | "Use no máximo 200 caracteres" |
| Serviço (admin) | Nome | obrigatório / mín. 3 caracteres | "Nome é obrigatório" / "O nome deve ter pelo menos 3 caracteres" |
| | Descrição | até 120 caracteres | "Use no máximo 120 caracteres" |
| | Preço | obrigatório, número > 0 (aceita vírgula) | "Preço é obrigatório" / "Digite um preço maior que zero, ex.: 35 ou 29,90" |
| | Duração | uma das opções | "Selecione a duração" |
| Filtro de serviços | Preço mín./máx. | só números; mínimo ≤ máximo | "Digite apenas números nos preços…" / "O preço mínimo não pode ser maior que o máximo" |

### Erros vindos da API
Erros de regra de negócio ou de comunicação aparecem num **alerta vermelho no topo do formulário/lista** (`MensagemErro.jsx`, `role="alert"`). Os dados digitados **não são apagados**, para o usuário só corrigir e tentar de novo.

O back-end sempre responde erros no formato `{ "erro": "...", "detalhes": ["..."] }`. O `services/api.js` junta os dois numa mensagem só (ex.: "Horário indisponível: Já existe agendamento entre 14:00 e 14:30").

| Situação | Código | Mensagem exibida (vinda da API) |
|---|---|---|
| Login inválido | 401 | "E-mail ou senha inválidos" |
| E-mail já cadastrado | 409 | "E-mail já cadastrado: Use outro e-mail ou faça login" |
| Horário ocupado por outra pessoa enquanto o cliente escolhia | 409 | "Horário indisponível: Já existe agendamento entre …" (a lista de horários é recarregada) |
| Nome de serviço repetido | 409 | "Já existe um serviço com esse nome" |
| Remover serviço com agendamentos futuros | 409 | "Serviço possui agendamentos futuros: … Desative o serviço em vez de excluir" |
| Cancelar/reagendar com menos de 2 h | 400 | "Antecedência insuficiente: …" |
| Horário fora do expediente | 400 | "Horário fora do expediente: Atendimento das 09:00 às 18:00 …" |
| Registro inexistente | 404 | "Serviço não encontrado" / "Agendamento não encontrado" |
| API fora do ar / sem internet | rede | "Não foi possível conectar ao servidor. Verifique se a API está rodando e tente novamente." + botão **Tentar novamente** |
| Sessão expirada ou token inválido | 401 | `api.js` limpa o token e redireciona para `/login` |

![Erro de login vindo da API](docs/telas/03-login-erro-api.png)
![Erro de comunicação com botão Tentar novamente](docs/telas/05-erro-api.png)

### Estados de carregamento (loading)
- **Listas** (serviços, meus agendamentos, painel, gerenciar serviços): enquanto a requisição não volta, aparece o componente `Carregando` (spinner + texto, `role="status"`), por exemplo "Buscando serviços...". Os contadores do painel mostram "·".
- **Horários livres:** ao trocar serviço ou data, só a área de horários mostra "Buscando horários livres...", sem travar o resto do formulário.
- **Botões de envio** ficam **desabilitados** e mudam o texto durante o envio ("Entrando...", "Criando conta...", "Salvando...", "Cancelando..."), evitando clique duplo e agendamento repetido.
- **Formulários de edição** (reagendar, editar serviço) mostram "Carregando..." até os dados atuais chegarem.
- Cada `useEffect` usa a flag `ativo` para não atualizar o estado de um componente que já foi desmontado.

![Estado de carregamento](docs/telas/05-carregando.png)

### Estados vazios e de sucesso
- **Lista vazia:** caixa tracejada com orientação · "Nenhum serviço encontrado. Ajuste a busca ou os preços.", "Você ainda não tem agendamentos. Ver serviços", "Não há horários livres nesta data. Escolha outro dia."
- **Sucesso:** faixa azul (`MensagemSucesso.jsx`, `role="status"`) após agendar, reagendar, cancelar ou salvar serviço · ex.: "Agendamento solicitado para sábado, 7 de novembro às 10:00. Status: pendente."
- **Ações destrutivas** (cancelar agendamento, remover serviço) pedem confirmação antes.
- **Horários indisponíveis** aparecem riscados e desabilitados; o botão "Cancelar" fica desabilitado (com dica) quando faltam menos de 2 h.

---
