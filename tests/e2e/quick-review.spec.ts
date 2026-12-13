import { expect, test } from "@playwright/test"

test("public buttons submit only their fixed hostname, including in visitor mode", async ({ page }) => {
  const starts: unknown[] = []
  await page.route("**/api/scans", async (route) => {
    starts.push(route.request().postDataJSON())
    await route.fulfill({ status: 429, json: { error: { code: "busy" } } })
  })
  await page.goto("/")
  await page.getByRole("button", { name: "Я посетитель" }).click()
  await page.getByPlaceholder("https://example.com").fill("https://example.org/private")
  for (const host of ["webguard", "wbtestlow", "wbtesthigh"]) {
    const domain = host + ".daxynpao.com"
    const button = page.locator(`.quick-review button[title="${domain}"]`)
    await button.click()
    await expect(page.locator(".quick-review [role=alert]")).toBeVisible()
    await expect(button).toBeEnabled()
    expect(starts.splice(0)).toEqual([{ domain }])
  }
  for (const path of ["/", "/scan"]) {
    await page.goto(path)
    await page.getByPlaceholder("example.com", { exact: true }).fill("https://webguard.daxynpao.com/")
    await page.getByRole("button", { name: "Проверить безопасность" }).click()
    await expect(page.locator(".quick-review [role=alert]")).toBeVisible()
    expect(starts.splice(0)).toEqual([{ domain: "webguard.daxynpao.com" }])
  }
})
