// The same binary format is used in the browser and the fixed-source API.
export const bytesPerEntry = 16
export const maximumEntries = 240000
export const maxAge = 24 * 60 * 60 * 1000
export const source = "https://cert.pl/en/warning-list/"
export function validTime(timestamp: number, now = Date.now()) {
  return Number.isFinite(timestamp) && timestamp > 0 && timestamp <= now + 300000 && timestamp >= now - maxAge
}
export function includesDigest(index: Uint8Array, digest: Uint8Array) {
  if (!index.length || index.length % bytesPerEntry || digest.length < bytesPerEntry) throw Error("format")
  let left = 0,
    right = index.length / bytesPerEntry - 1
  while (left <= right) {
    const mid = (left + right) >>> 1
    let cmp = 0
    for (let i = 0; i < bytesPerEntry && cmp === 0; i++) cmp = index[mid * bytesPerEntry + i] - digest[i]
    if (!cmp) return true
    if (cmp < 0) left = mid + 1
    else right = mid - 1
  }
  return false
}
