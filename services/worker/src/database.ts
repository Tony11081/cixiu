import { drizzle } from 'drizzle-orm/postgres-js';
import postgres from 'postgres';

const connectionString = process.env.DATABASE_URL || 'postgresql://stitchflow:password@localhost:5432/stitchflow';

const client = postgres(connectionString);

export const db = () => drizzle(client);