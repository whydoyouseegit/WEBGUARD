import { config } from "dotenv"
import { drizzle } from "drizzle-orm/node-postgres"
import { migrate } from "drizzle-orm/node-postgres/migrator"
import { versions } from "./schema"
import { policy, ids } from "../../config/scoring"
config({ path: [".env.local", ".env"], quiet: true })
async function main() {
  const connection = process.env.DATABASE_DIRECT_URL || process.env.DATABASE_URL
  if (!connection) throw Error("DATABASE_URL required")
  const db = drizzle(connection)
  try {
    await migrate(db, { migrationsFolder: "drizzle" })
    await db
      .insert(versions)
      .values({ version: policy.version, policy, parameters: ids.length })
      .onConflictDoNothing()
    console.log("Migrated WEBGUARD", policy.version)
  } finally {
    await db.$client.end()
  }
}
main().catch((e) => {
  console.error(e.code || e.name)
  process.exitCode = 1
})
