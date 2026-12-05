import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { conectarBanco } from './config/db.js';
import { env } from './config/env.js';
import { Servico } from './models/Servico.js';
import { Usuario } from './models/Usuario.js';

await conectarBanco();

if (!(await Usuario.exists({ email: env.admin.email.toLowerCase() }))) {
  await Usuario.create({
    nome: env.admin.nome,
    email: env.admin.email,
    senha: await bcrypt.hash(env.admin.senha, 10),
    perfil: 'admin',
  });
  console.log(`Admin criado: ${env.admin.email}`);
} else {
  console.log('Admin já existe, nada a fazer');
}

// Clientes de demonstração (os mesmos usados nos testes do front)
const clientes = [
  { nome: 'João Pereira', email: 'joao@email.com', telefone: '83988881111' },
  { nome: 'Maria Silva', email: 'maria@email.com', telefone: '83977772222' },
  { nome: 'Carlos Lima', email: 'carlos@email.com', telefone: '83966663333' },
];
for (const c of clientes) {
  if (!(await Usuario.exists({ email: c.email }))) {
    await Usuario.create({ ...c, senha: await bcrypt.hash('cliente123', 10), perfil: 'cliente' });
    console.log(`Cliente de demonstração criado: ${c.email} / cliente123`);
  }
}

if ((await Servico.countDocuments()) === 0) {
  await Servico.insertMany([
    { nome: 'Corte masculino', descricao: 'Corte na tesoura ou máquina', preco: 35, duracaoMinutos: 30 },
    { nome: 'Barba', descricao: 'Modelagem e acabamento com toalha quente', preco: 25, duracaoMinutos: 30 },
    { nome: 'Corte + barba', descricao: 'Os dois serviços em um só horário', preco: 55, duracaoMinutos: 60 },
    { nome: 'Sobrancelha', descricao: 'Design e limpeza', preco: 15, duracaoMinutos: 30 },
    { nome: 'Pigmentação de barba', descricao: 'Preenchimento de falhas com pigmento', preco: 40, duracaoMinutos: 30 },
    { nome: 'Hidratação capilar', descricao: 'Tratamento para fios ressecados', preco: 45, duracaoMinutos: 60 },
  ]);
  console.log('Serviços de exemplo criados');
}

await mongoose.disconnect();
