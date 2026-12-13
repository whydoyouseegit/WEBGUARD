import { chromium } from "@playwright/test"
import { mkdir } from "node:fs/promises"
const base = process.env.PLAYWRIGHT_URL || "http://127.0.0.1:3000"
if (!["localhost", "127.0.0.1"].includes(new URL(base).hostname)) throw Error("Local demo only")
const folder = "docs/screenshots"
await mkdir(folder, { recursive: true })
const browser = await chromium.launch({ channel: process.env.WG_CHROME || undefined })
const page = await browser.newPage({
  viewport: { width: 1440, height: 1000 },
  locale: "ru-RU",
  timezoneId: "Europe/Moscow",
})
page.on("pageerror", (error) => console.error(error.message))
page.on("console", (msg) => {
  if (["warning", "error"].includes(msg.type())) console.log(msg.text().slice(0, 200))
})
async function capture(name, path, fullPage = false) {
  if (path) await page.goto(base + path)
  await page.mouse.move(2, 2)
  await page.evaluate(() => document.fonts.ready)
  await page.waitForTimeout(1400)
  const width = await page.evaluate(() => document.documentElement.scrollWidth)
  console.log(name, page.viewportSize().width, width)
  await page.screenshot({ path: folder + "/" + name + ".png", fullPage })
}
try {
  await capture("01-home", "/")
  await capture("02-scan", "/scan")
  for (const [i, name] of ["Минимальная защита", "Частичная защита", "Расширенная защита"].entries()) {
    await page.goto(base + "/scan")
    await page.getByRole("button", { name }).click()
    await page.waitForURL(/\/report\/[a-f0-9-]+$/)
    await page.locator(".score-ring").waitFor()
    if (i === 1) {
      await capture("03-report")
      await page.getByRole("button", { name: "HTTP-заголовки" }).click()
      await page.locator(".check summary").first().click()
      await capture("04-rule")
    }
  }
  await capture("05-history", "/history")
  await page.goto(base + "/compare")
  await page.locator("select").first().selectOption({ index: 1 })
  await page.getByText("+61", { exact: true }).waitFor()
  await capture("06-compare")
  await capture("07-knowledge", "/knowledge?article=csp")
  await capture("08-methodology", "/methodology")
  await page.getByRole("button", { name: "Switch to English" }).click()
  await capture("09-english", "/report/demo")
  await page.getByRole("button", { name: "Перейти на русский" }).click()
  await page.setViewportSize({ width: 390, height: 844 })
  await capture("10-mobile", "/")
  await capture("11-mobile-report", "/report/demo")
  await page.goto(base + "/scan?mode=visitor")
  await page.getByPlaceholder("https://example.com").fill("https://example.com.other.org/login")
  await page.getByLabel("Ожидаемый домен").fill("example.com")
  await page.getByRole("button", { name: "Проверить ссылку" }).click()
  await page.locator(".visitor-result").waitFor()
  await capture("12-visitor-mobile")
  await page.setViewportSize({ width: 1440, height: 1000 })
  await capture("13-visitor", undefined, true)
} finally {
  await browser.close()
}
