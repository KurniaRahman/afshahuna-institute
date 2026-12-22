import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';
import * as schema from './schema';

const connectionString = process.env.DATABASE_URL;

declare global {
  var __afshahunaPgClient: ReturnType<typeof postgres> | undefined;
}

function getPgClient() {
  if (!connectionString) {
    throw new Error('DATABASE_URL environment variable is not set.');
  }

  if (process.env.NODE_ENV !== 'production') {
    if (!globalThis.__afshahunaPgClient) {
      globalThis.__afshahunaPgClient = postgres(connectionString, {
        prepare: false,
      });
    }
    return globalThis.__afshahunaPgClient;
  }

  return postgres(connectionString, { prepare: false });
}

export function getDb() {
  return drizzle(getPgClient(), { schema });
}

export const db = connectionString ? drizzle(getPgClient(), { schema }) : null;
