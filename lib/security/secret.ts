import { createHmac } from "node:crypto"
export function hash(value: string) {
  const key = process.env.SESSION_SECRET
  if (!key || key.length < 32) throw Error("config")
  return createHmac("sha256", key).update(value).digest("hex")
}
