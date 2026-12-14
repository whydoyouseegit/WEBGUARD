import { expect, test } from "@playwright/test"
import demo from "@/config/demo.json"

test("SUPER LOW opens an offline example with filters in both languages", async ({ page }) => {
  const unexpected: string[] = []
  page.on("request", (request) => {
    const u = new URL(request.url())
    if (u.pathname.startsWith("/api/scans") || /\.(invalid|test)$/.test(u.hostname))
      unexpected.push(u.pathname)
  })
  await page.goto("/")
  await page.getByRole("link", { name: "SUPER LOW · Симуляция" }).click()
  await expect(page).toHaveURL(/\/report\/super-low$/)
  await expect(page.locator("h1")).toHaveText("SUPER LOW")
  await expect(page.locator(".simulation-label")).toContainText("Учебная симуляция")
  await expect(page.locator(".score-ring b")).toHaveText("14")
  await expect(page.locator(".score-ring span")).toHaveText("F")
  await expect(page.locator(".dashgrid .recharts-label-list text")).toHaveText([
    "8",
    "16",
    "0",
    "13",
    "10",
    "50",
  ])
  await expect(page.getByRole("button", { name: "Экспорт" })).toHaveCount(0)
  await page.getByRole("button", { name: "Все рекомендации" }).click()
  await expect(page.locator("section .check")).toHaveCount(34)
  await page.getByRole("combobox", { name: "Все риски" }).selectOption("critical")
  await expect(page.locator("section .check")).toHaveCount(3)
  await page.getByRole("button", { name: "Switch to English" }).click()
  await expect(page.locator(".simulation-label")).toContainText("Training simulation")
  await page.setViewportSize({ width: 320, height: 800 })
  for (const path of ["/scan", "/scan?mode=visitor"]) {
    await page.goto(path)
    await expect(page.locator(".quick-review button")).toHaveCount(3)
    await page.getByRole("link", { name: "SUPER LOW · Simulation" }).click()
    await expect(page.locator(".score-ring span")).toHaveText("F")
    await page.evaluate(() => document.fonts.ready)
    await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  }
  expect(unexpected).toEqual([])
})

test("LOW offers a separate simulation without changing the live report or other sites", async ({ page }) => {
  for (const site of ["wbtestlow", "wbtesthigh", "webguard"]) {
    const domain = site + ".daxynpao.com"
    await page.route("**/api/scans/" + site + "/results", (route) =>
      route.fulfill({ json: { ...demo, id: site, domain, profile: null } }),
    )
    await page.goto("/report/" + site)
    await expect(page.locator("h1")).toHaveText(domain)
    await expect(page.locator(".score-ring b")).toHaveText(String(demo.rating.score))
    await expect(page.locator(".dashboard .super-low-link")).toHaveCount(site === "wbtestlow" ? 1 : 0)
    await expect(page.locator('.dashboard a[href="https://wbtestlow.daxynpao.com/#markup"]')).toHaveCount(
      site === "wbtestlow" ? 1 : 0,
    )
  }
})
