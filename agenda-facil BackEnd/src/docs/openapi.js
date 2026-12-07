// Especificação OpenAPI 3.0 da API (servida em /docs e /docs.json)
const ref = (nome) => ({ $ref: `#/components/schemas/${nome}` });
const resp = (nome) => ({ $ref: `#/components/responses/${nome}` });
const json = (schema, example) => ({ 'application/json': { schema, ...(example ? { example } : {}) } });
const idParam = { name: 'id', in: 'path', required: true, schema: { type: 'string', example: '665f1c2e8b1c2a0012a3b4c5' } };
const query = (name, schema, description) => ({ name, in: 'query', required: false, schema, description });
const paginacao = [
  query('page', { type: 'integer', minimum: 1, default: 1 }, 'Página atual'),
  query('limit', { type: 'integer', minimum: 1, maximum: 100, default: 10 }, 'Itens por página'),
];
const seguro = [{ bearerAuth: [] }];

export const openapi = {
  openapi: '3.0.3',
  info: {
    title: 'AgendaFácil API',
    version: '1.0.0',
    description:
      'API REST para agendamento em barbearias e salões.\n\n' +
      'Para testar rotas protegidas: faça login em `POST /auth/login`, clique em **Authorize** e informe o token JWT.\n\n' +
      '**Regras principais:** sem sobreposição de horários; expediente configurável (padrão 09h-18h) e horário futuro; ' +
      'cliente cancela/altera com 2h de antecedência; serviço com agendamentos futuros só pode ser desativado.',
  },
  servers: [{ url: '/api/v1', description: 'API v1' }],
  tags: [
    { name: 'Auth', description: 'Cadastro, login e usuário logado' },
    { name: 'Serviços', description: 'Catálogo de serviços' },
    { name: 'Agendamentos', description: 'Agenda de clientes' },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Erro: {
        type: 'object',
        properties: { erro: { type: 'string' }, detalhes: { type: 'array', items: { type: 'string' } } },
        example: { erro: 'Horário indisponível', detalhes: ['Já existe agendamento entre 14:00 e 14:30'] },
      },
      Paginacao: {
        type: 'object',
        properties: {
          page: { type: 'integer' },
          limit: { type: 'integer' },
          total: { type: 'integer' },
          totalPages: { type: 'integer' },
        },
      },
      Usuario: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          nome: { type: 'string' },
          email: { type: 'string', format: 'email' },
          telefone: { type: 'string' },
          perfil: { type: 'string', enum: ['admin', 'cliente'] },
        },
      },
      RegisterInput: {
        type: 'object',
        required: ['nome', 'email', 'senha'],
        properties: {
          nome: { type: 'string', example: 'Maria Silva' },
          email: { type: 'string', example: 'maria@email.com' },
          senha: { type: 'string', minLength: 6, example: '123456' },
          telefone: { type: 'string', example: '83999999999' },
        },
      },
      LoginInput: {
        type: 'object',
        required: ['email', 'senha'],
        properties: { email: { type: 'string', example: 'maria@email.com' }, senha: { type: 'string', example: '123456' } },
      },
      LoginResponse: {
        type: 'object',
        properties: { token: { type: 'string', example: 'eyJhbGciOi...' }, usuario: ref('Usuario') },
      },
      Servico: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          nome: { type: 'string' },
          descricao: { type: 'string' },
          preco: { type: 'number' },
          duracaoMinutos: { type: 'integer' },
          ativo: { type: 'boolean' },
        },
      },
      ServicoInput: {
        type: 'object',
        required: ['nome', 'preco', 'duracaoMinutos'],
        properties: {
          nome: { type: 'string', example: 'Corte masculino' },
          descricao: { type: 'string', example: 'Corte na tesoura ou máquina' },
          preco: { type: 'number', example: 35 },
          duracaoMinutos: { type: 'integer', example: 30 },
          ativo: { type: 'boolean', default: true },
        },
      },
      Agendamento: {
        type: 'object',
        properties: {
          id: { type: 'string' },
          cliente: ref('Usuario'),
          servico: ref('Servico'),
          dataHoraInicio: { type: 'string', format: 'date-time' },
          dataHoraFim: { type: 'string', format: 'date-time' },
          status: { type: 'string', enum: ['pendente', 'confirmado', 'concluido', 'cancelado'] },
          observacoes: { type: 'string' },
        },
      },
      AgendamentoInput: {
        type: 'object',
        required: ['servicoId', 'dataHoraInicio'],
        properties: {
          servicoId: { type: 'string', example: '665f1c2e8b1c2a0012a3b4c5' },
          dataHoraInicio: { type: 'string', example: '2026-11-05T14:00:00-03:00' },
          observacoes: { type: 'string', example: 'Primeira vez' },
          clienteId: { type: 'string', description: 'Somente admin: agenda em nome de outro cliente' },
        },
      },
      AgendamentoUpdate: {
        type: 'object',
        properties: {
          servicoId: { type: 'string' },
          dataHoraInicio: { type: 'string', example: '2026-11-06T10:00:00-03:00' },
          observacoes: { type: 'string' },
        },
      },
      StatusInput: {
        type: 'object',
        required: ['status'],
        properties: { status: { type: 'string', enum: ['pendente', 'confirmado', 'concluido', 'cancelado'], example: 'confirmado' } },
      },
    },
    responses: {
      BadRequest: { description: 'Dados inválidos (400)', content: json(ref('Erro')) },
      Unauthorized: { description: 'Token ausente, inválido ou expirado (401)', content: json(ref('Erro')) },
      Forbidden: { description: 'Sem permissão (403)', content: json(ref('Erro')) },
      NotFound: { description: 'Recurso não encontrado (404)', content: json(ref('Erro')) },
      Conflict: { description: 'Conflito (409)', content: json(ref('Erro')) },
    },
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Cadastrar cliente',
        description: 'Rota pública. O perfil criado é sempre `cliente`.',
        requestBody: { required: true, content: json(ref('RegisterInput')) },
        responses: {
          201: { description: 'Cliente criado', content: json({ type: 'object', properties: { usuario: ref('Usuario') } }) },
          400: resp('BadRequest'),
          409: resp('Conflict'),
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Login (retorna JWT)',
        requestBody: { required: true, content: json(ref('LoginInput')) },
        responses: { 200: { description: 'Login realizado', content: json(ref('LoginResponse')) }, 400: resp('BadRequest'), 401: resp('Unauthorized') },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Dados do usuário logado',
        security: seguro,
        responses: { 200: { description: 'Usuário', content: json({ type: 'object', properties: { usuario: ref('Usuario') } }) }, 401: resp('Unauthorized') },
      },
    },
    '/servicos': {
      get: {
        tags: ['Serviços'],
        summary: 'Listar serviços (com filtros e paginação)',
        description: 'Rota pública. Quem não é admin só vê serviços ativos.',
        parameters: [
          query('nome', { type: 'string' }, 'Busca parcial pelo nome'),
          query('precoMin', { type: 'number' }, 'Preço mínimo'),
          query('precoMax', { type: 'number' }, 'Preço máximo'),
          query('ativo', { type: 'string', enum: ['true', 'false'] }, 'Somente admin'),
          ...paginacao,
        ],
        responses: {
          200: {
            description: 'Lista paginada',
            content: json({ type: 'object', properties: { data: { type: 'array', items: ref('Servico') }, paginacao: ref('Paginacao') } }),
          },
          400: resp('BadRequest'),
        },
      },
      post: {
        tags: ['Serviços'],
        summary: 'Criar serviço (admin)',
        security: seguro,
        requestBody: { required: true, content: json(ref('ServicoInput')) },
        responses: { 201: { description: 'Criado', content: json(ref('Servico')) }, 400: resp('BadRequest'), 401: resp('Unauthorized'), 403: resp('Forbidden') },
      },
    },
    '/servicos/{id}': {
      get: {
        tags: ['Serviços'],
        summary: 'Detalhar serviço',
        parameters: [idParam],
        responses: { 200: { description: 'Serviço', content: json(ref('Servico')) }, 400: resp('BadRequest'), 404: resp('NotFound') },
      },
      put: {
        tags: ['Serviços'],
        summary: 'Atualizar serviço (admin)',
        security: seguro,
        parameters: [idParam],
        requestBody: { required: true, content: json(ref('ServicoInput')) },
        responses: {
          200: { description: 'Atualizado', content: json(ref('Servico')) },
          400: resp('BadRequest'),
          401: resp('Unauthorized'),
          403: resp('Forbidden'),
          404: resp('NotFound'),
        },
      },
      delete: {
        tags: ['Serviços'],
        summary: 'Excluir serviço (admin)',
        description: 'Retorna 409 se houver agendamentos futuros; nesse caso desative o serviço com `ativo: false`.',
        security: seguro,
        parameters: [idParam],
        responses: {
          200: { description: 'Excluído', content: json({ type: 'object', properties: { mensagem: { type: 'string' } } }) },
          400: resp('BadRequest'),
          401: resp('Unauthorized'),
          403: resp('Forbidden'),
          404: resp('NotFound'),
          409: resp('Conflict'),
        },
      },
    },
    '/agendamentos': {
      get: {
        tags: ['Agendamentos'],
        summary: 'Listar agendamentos (filtros e paginação)',
        description: 'Cliente vê apenas os seus; admin vê todos.',
        security: seguro,
        parameters: [
          query('data', { type: 'string', example: '2026-11-05' }, 'Dia (AAAA-MM-DD)'),
          query('status', { type: 'string', enum: ['pendente', 'confirmado', 'concluido', 'cancelado'] }),
          query('servicoId', { type: 'string' }),
          query('clienteId', { type: 'string' }, 'Somente admin'),
          ...paginacao,
        ],
        responses: {
          200: {
            description: 'Lista paginada',
            content: json({ type: 'object', properties: { data: { type: 'array', items: ref('Agendamento') }, paginacao: ref('Paginacao') } }),
          },
          400: resp('BadRequest'),
          401: resp('Unauthorized'),
        },
      },
      post: {
        tags: ['Agendamentos'],
        summary: 'Criar agendamento',
        description: 'A duração vem do serviço. Retorna 409 se o horário conflitar com outro agendamento ativo.',
        security: seguro,
        requestBody: { required: true, content: json(ref('AgendamentoInput')) },
        responses: {
          201: { description: 'Criado', content: json(ref('Agendamento')) },
          400: resp('BadRequest'),
          401: resp('Unauthorized'),
          403: resp('Forbidden'),
          404: resp('NotFound'),
          409: resp('Conflict'),
        },
      },
    },
    '/agendamentos/horarios': {
      get: {
        tags: ['Agendamentos'],
        summary: 'Horários do dia (livres/ocupados) para um serviço',
        description: 'Gera a grade do expediente no intervalo INTERVALO_MINUTOS, considerando a duração do serviço.',
        security: seguro,
        parameters: [
          { name: 'data', in: 'query', required: true, schema: { type: 'string', example: '2026-12-10' } },
          { name: 'servicoId', in: 'query', required: true, schema: { type: 'string' } },
          query('ignorarId', { type: 'string' }, 'ID do agendamento sendo reagendado (não conta como ocupado)'),
        ],
        responses: {
          200: {
            description: 'Grade de horários',
            content: json({ type: 'object' }, {
              data: '2026-12-10',
              servicoId: '665f1c2e8b1c2a0012a3b4c5',
              duracaoMinutos: 30,
              horarios: [{ hora: '09:00', inicio: '2026-12-10T12:00:00.000Z', livre: true }],
            }),
          },
          400: resp('BadRequest'),
          401: resp('Unauthorized'),
          404: resp('NotFound'),
        },
      },
    },
    '/agendamentos/{id}': {
      get: {
        tags: ['Agendamentos'],
        summary: 'Detalhar agendamento (dono ou admin)',
        security: seguro,
        parameters: [idParam],
        responses: {
          200: { description: 'Agendamento', content: json(ref('Agendamento')) },
          400: resp('BadRequest'),
          401: resp('Unauthorized'),
          403: resp('Forbidden'),
          404: resp('NotFound'),
        },
      },
      put: {
        tags: ['Agendamentos'],
        summary: 'Reagendar / editar (dono ou admin)',
        description:
          'Somente agendamentos pendentes ou confirmados. O cliente precisa de 2h de antecedência e, ao mudar o horário, o status volta para `pendente`.',
        security: seguro,
        parameters: [idParam],
        requestBody: { required: true, content: json(ref('AgendamentoUpdate')) },
        responses: {
          200: { description: 'Atualizado', content: json(ref('Agendamento')) },
          400: resp('BadRequest'),
          401: resp('Unauthorized'),
          403: resp('Forbidden'),
          404: resp('NotFound'),
          409: resp('Conflict'),
        },
      },
      delete: {
        tags: ['Agendamentos'],
        summary: 'Cancelar agendamento (dono ou admin)',
        description: 'Marca como `cancelado`. O cliente precisa de 2h de antecedência (400 caso contrário).',
        security: seguro,
        parameters: [idParam],
        responses: {
          200: {
            description: 'Cancelado',
            content: json({ type: 'object', properties: { mensagem: { type: 'string' }, agendamento: ref('Agendamento') } }),
          },
          400: resp('BadRequest'),
          401: resp('Unauthorized'),
          403: resp('Forbidden'),
          404: resp('NotFound'),
        },
      },
    },
    '/agendamentos/{id}/status': {
      put: {
        tags: ['Agendamentos'],
        summary: 'Alterar status (admin)',
        description: 'Transições: pendente → confirmado/cancelado; confirmado → concluido/cancelado.',
        security: seguro,
        parameters: [idParam],
        requestBody: { required: true, content: json(ref('StatusInput')) },
        responses: {
          200: { description: 'Atualizado', content: json(ref('Agendamento')) },
          400: resp('BadRequest'),
          401: resp('Unauthorized'),
          403: resp('Forbidden'),
          404: resp('NotFound'),
        },
      },
    },
  },
};
