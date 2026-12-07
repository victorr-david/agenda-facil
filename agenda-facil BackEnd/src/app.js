import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import morgan from 'morgan';
import swaggerUi from 'swagger-ui-express';
import { env } from './config/env.js';
import { openapi } from './docs/openapi.js';
import { errorHandler, rotaNaoEncontrada } from './middlewares/errorHandler.js';
import routes from './routes/index.js';

export const app = express();

app.use(helmet({ contentSecurityPolicy: false })); // CSP desativada para a UI do Swagger
app.use(cors({ origin: env.corsOrigin }));
app.use(express.json({ limit: '100kb' }));
app.use(morgan('dev'));

app.get('/health', (_req, res) => res.json({ status: 'ok' }));
app.get('/docs.json', (_req, res) => res.json(openapi));
app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi, { customSiteTitle: 'AgendaFácil - API' }));
app.use('/api/v1', routes);

app.use(rotaNaoEncontrada);
app.use(errorHandler);
