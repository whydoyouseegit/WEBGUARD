import { config } from "dotenv"
config({ path: [".env.local", ".env"], quiet: true })
async function cleanup() {
  const { purge, stale } = await import("./queries")
  await stale()
  await purge()
  const { pool } = await import("./client")
  await pool.end()
}
cleanup().catch(() => {
  console.error("Cleanup failed")
  process.exitCode = 1
})
