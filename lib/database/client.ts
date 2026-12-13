import { Pool } from "pg"
import { drizzle } from "drizzle-orm/node-postgres"
import * as schema from "./schema"
const globalDb = globalThis as typeof globalThis & { webguardPool?: Pool }
export const pool = (globalDb.webguardPool ??= new Pool({
  connectionString: process.env.DATABASE_URL,
  max: 5,
  idleTimeoutMillis: 10000,
  connectionTimeoutMillis: 5000,
  statement_timeout: 10000,
}))
export const db = drizzle(pool, { schema })
