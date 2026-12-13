import { config } from "dotenv"
import { setTimeout as wait } from "node:timers/promises"
config({ path: [".env.local", ".env"], quiet: true })
async function main() {
  if (process.env.WORKER_MODE !== "external" || !process.env.DATABASE_URL) throw Error("configuration")
  const { nextJob } = await import("./queue")
  const { purge, stale } = await import("@/lib/database/queries")
  const { pool } = await import("@/lib/database/client")
  let active = true,
    clean = 0
  process.on("SIGTERM", () => {
    active = false
  })
  process.on("SIGINT", () => {
    active = false
  })
  while (active) {
    try {
      if (Date.now() > clean) {
        await stale()
        await purge()
        clean = Date.now() + 60000
      }
      if (!(await nextJob())) await wait(850)
    } catch {
      console.error(JSON.stringify({ event: "worker_error" }))
      await wait(3000)
    }
  }
  await pool.end()
}
main().catch(() => {
  console.error("Set WORKER_MODE=external and DATABASE_URL")
  process.exitCode = 1
})
