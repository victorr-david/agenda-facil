import mongoose from 'mongoose';
import { env } from './env.js';

export async function conectarBanco() {
  mongoose.set('strictQuery', true);
  await mongoose.connect(env.mongoUri);
  console.log('MongoDB conectado');
}
