import { DatabaseConfig } from '../types';
import dotenv from 'dotenv';

dotenv.config();

export const getDatabaseConfig = (): DatabaseConfig => {
  return {
    type: (process.env.DB_TYPE as DatabaseConfig['type']) || 'json',
    path: process.env.DB_PATH,
    host: process.env.DB_HOST,
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT, 10) : undefined,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  };
};

export const isProduction = (): boolean => {
  return process.env.NODE_ENV === 'production';
};

export const isDevelopment = (): boolean => {
  return process.env.NODE_ENV === 'development';
};
