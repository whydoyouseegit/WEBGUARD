import { test, expect } from "@playwright/test"
import { createHash } from "node:crypto"
import { readFile } from "node:fs/promises"

test("visitor mode uses only a common list and does not send or export link details", async ({ page }) => {
  const requests: string[] = []
  const errors: string[] = []
  page.on("pageerror", (error) => errors.push(error.message))
  page.on("request", (r) => requests.push([r.url(), r.postData(), r.headers()["referer"]].join("|")))
  await page.route("**/api/visitor/warnings", (route) =>
    route.fulfill({
      body: createHash("sha256").update("example.org").digest().subarray(0, 16),
      contentType: "application/octet-stream",
      headers: { "X-Webguard-Snapshot": new Date().toISOString() },
    }),
  )
  await page.goto("/")
  await page.getByRole("button", { name: "Я посетитель" }).click()
  await page
    .getByPlaceholder("https://example.com")
    .fill("https://www.example.org/private/DO_NOT_SEND?token=DO_NOT_SEND")
  await page.getByRole("button", { name: "Проверить ссылку" }).click()
  await expect(page.getByText("Не переходите по ссылке")).toBeVisible()
  await expect(page.locator(".actual-host")).toHaveText("www.example.org")
  await expect(page.locator(".observation").first()).toContainText("найден домен example.org")
  await page.getByRole("button", { name: "Switch to English" }).click()
  await expect(page.getByText("Avoid opening this link")).toBeVisible()
  const download = page.waitForEvent("download")
  await page.getByRole("button", { name: "JSON" }).click()
  const text = await readFile(await (await download).path(), "utf8")
  expect(JSON.parse(text).reputation.state).toBe("match")
  expect(text).not.toContain("DO_NOT_SEND")
  expect(await page.evaluate(() => JSON.stringify([localStorage, sessionStorage]))).not.toContain(
    "DO_NOT_SEND",
  )
  expect(requests.some((r) => r.includes("/api/visitor/warnings"))).toBeTruthy()
  expect(requests.some((r) => /example\.org|DO_NOT_SEND|api\/scans|api\/domains/.test(r))).toBeFalsy()
  expect(errors).toEqual([])
})
test("switch from verification with an existing domain, unknown result and optional comparison on mobile", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 })
  await page.route("**/api/visitor/warnings", (r) => r.fulfill({ status: 503, body: "" }))
  await page.goto("/scan")
  await page.getByPlaceholder("example.com").fill("secure.example.com")
  await page.getByRole("button", { name: "Проверить безопасность" }).click()
  await page.getByRole("button", { name: "Я посетитель" }).click()
  await expect(page.getByText("Проверка неполная")).toBeVisible()
  await expect(page.locator(".actual-host")).toHaveText("secure.example.com")
  await page.getByRole("button", { name: "Проверить другую ссылку" }).click()
  await page.getByPlaceholder("https://example.com").fill("https://example.com.other.org")
  await page.getByLabel("Ожидаемый домен").fill("example.com")
  await page.getByRole("button", { name: "Проверить ссылку" }).click()
  await expect(page.getByText("Не переходите по ссылке")).toBeVisible()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(375)
  await page.getByRole("button", { name: "Я владелец" }).click()
  await expect(page.getByRole("button", { name: "DNS TXT" })).toBeVisible()
})
test("visitor mode has no domain start permission", async ({ request, baseURL }) => {
  const r = await request.post("/api/scans", {
    data: { domain: "example.org", visitor: true },
    headers: { Origin: baseURL! },
  })
  expect(r.status()).toBe(400)
  const response = await request.post("/api/scans", {
    data: { domain: "example.org" },
    headers: { Origin: baseURL! },
  })
  expect(response.status()).toBe(403)
})
