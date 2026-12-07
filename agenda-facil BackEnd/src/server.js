import { app } from './app.js';
import { conectarBanco } from './config/db.js';
import { env } from './config/env.js';

try {
  await conectarBanco();
  app.listen(env.port, () => {
    console.log(`API rodando em http://localhost:${env.port}`);
    console.log(`Documentação: http://localhost:${env.port}/docs`);
  });
} catch (err) {
  console.error('Falha ao iniciar a aplicação:', err.message);
  process.exit(1);
}
