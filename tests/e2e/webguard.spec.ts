import { test, expect } from "@playwright/test"
test("homepage, language, knowledge, validation, challenge and report filter", async ({ page }) => {
  await page.goto("/")
  await page.getByRole("button", { name: "Switch to English" }).click()
  const heading = page.getByRole("heading", { level: 1 })
  await expect(heading).toHaveCount(1)
  await expect(heading).toContainText("Security")
  await page.reload()
  await expect(page.locator("html")).toHaveAttribute("lang", "en")
  await page.goto("/knowledge")
  await page.getByPlaceholder("Search articles").fill("HSTS")
  await expect(page.locator("article h2")).toContainText("HSTS")
  await page.goto("/report/demo")
  await page.getByRole("button", { name: "HTTP Headers" }).click()
  await page.getByPlaceholder("Search by name").fill("Strict-Transport")
  await expect(page.locator("section .check")).toHaveCount(1)
  await page.locator("section .check summary").click()
  await expect(page.getByText("max-age=300", { exact: true }).first()).toBeVisible()
  await page.goto("/")
  await page.getByPlaceholder("example.com").fill("127.0.0.1")
  await page.getByRole("button", { name: "Check security" }).click()
  await page.getByRole("button", { name: "DNS TXT" }).click()
  await expect(page.getByRole("main").getByRole("alert")).toContainText("Check the input")
  await page.getByRole("button", { name: "Change", exact: true }).click()
  await page.getByPlaceholder("example.com").fill("example.org")
  await page.getByRole("button", { name: "Check security" }).click()
  await page.getByRole("button", { name: "HTTPS file" }).click()
  await expect(page.locator("code").first()).toContainText("https://example.org/.well-known/webguard.txt")
})
test("lab to report, private downloads, compare, history and delete", async ({ page, request }) => {
  const errors: string[] = []
  page.on("pageerror", (e) => errors.push(e.message))
  let id = ""
  for (const label of ["Минимальная защита", "Расширенная защита"]) {
    await page.goto("/scan")
    await page.getByRole("button", { name: label }).click()
    await expect(page).toHaveURL(/\/report\/[\da-f-]+$/)
    await expect(page.locator(".score-ring b")).toHaveText(label.startsWith("М") ? "39" : "100")
    id = page.url().split("/").at(-1)!
  }
  expect((await request.get("/api/scans/" + id + "/results")).status()).toBe(404)
  for (const ext of ["pdf", "csv", "json"]) {
    const r = await page.request.get("/api/reports/" + id + "/" + ext)
    expect(r.status()).toBe(200)
    const data = await r.body()
    if (ext === "pdf") expect(data.subarray(0, 4).toString()).toBe("%PDF")
    expect(data.toString()).not.toContain("DO_NOT_STORE_COOKIE")
  }
  await page.getByRole("link", { name: "Сравнить", exact: true }).click()
  await expect(page.getByText("+61", { exact: true })).toBeVisible()
  await expect(page.getByText(/Исправлено ·/)).toBeVisible()
  await page.goto("/history")
  await expect(page.locator(".history")).toHaveCount(2)
  page.once("dialog", (dialog) => dialog.accept())
  await page.getByRole("button", { name: "Удалить" }).first().click()
  await expect(page.locator(".history")).toHaveCount(1)
  expect((await page.request.get("/api/scans/" + id + "/results")).status()).toBe(404)
  expect(errors).toEqual([])
})
test("mobile pages do not overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 })
  for (const path of [
    "/",
    "/scan",
    "/history",
    "/compare",
    "/report/demo",
    "/about",
    "/methodology",
    "/knowledge",
    "/privacy",
    "/terms",
  ]) {
    await page.goto(path)
    await expect(page.locator("main h1").first()).toBeVisible()
    await page.evaluate(() => document.fonts.ready)
    expect(await page.evaluate(() => document.documentElement.scrollWidth), path).toBeLessThanOrEqual(375)
  }
})
test("origin and verification guards", async ({ request, baseURL }) => {
  const data = { domain: "example.org" }
  expect(
    (await request.post("/api/scans", { data, headers: { Origin: "https://other.invalid" } })).status(),
  ).toBe(403)
  expect((await request.post("/api/scans", { data, headers: { Origin: baseURL! } })).status()).toBe(403)
  expect(
    (
      await request.post("/api/domains/verify", {
        data: { domain: "localhost" },
        headers: { Origin: baseURL! },
      })
    ).status(),
  ).toBe(400)
})
