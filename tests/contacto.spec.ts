import { test, expect } from '@playwright/test'
import { pathToFileURL } from 'node:url'

for (const width of [320, 390, 768, 1280]) {
  test('Contacto a ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto(pathToFileURL('index.html').href)
    const submit = page.getByRole('button', { name: 'Enviar' })
    await page.locator('[name=nombre]').fill('  ')
    await page.locator('[name=email]').fill('ana@empresa')
    await page.locator('textarea').fill('  ')
    await submit.click()
    await expect(page.locator('[aria-invalid=true]')).toHaveCount(3)
    await expect(page.locator('[name=nombre]')).toBeFocused()
    await page.locator('[name=nombre]').fill('Ana')
    await page.locator('[name=email]').fill('ana@empresa.pe')
    await page.locator('textarea').fill('Necesito dos laptops')
    await expect(page.getByRole('tooltip')).toBeVisible()
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width)
    await submit.click()
    await expect(page.getByRole('status')).toHaveText('Gracias por contactarnos')
    await expect(page.getByRole('tooltip')).toBeHidden()
  })
}

if (process.env.CONTACT_CHROME) test.use({ channel: 'chrome' })


test('Límite, confirmación y edición', async ({ page }) => {
  await page.goto(pathToFileURL('index.html').href)
  await page.locator('[name=nombre]').fill('Ana')
  await page.locator('[name=email]').fill('ana@empresa.pe')
  const area = page.locator('textarea')
  const button = page.locator('button')
  await area.fill('á b'.repeat(333))
  await area.press('End')
  await area.press('x')
  await expect(area).toHaveValue('á b'.repeat(333))
  await expect(page.locator('#char-count')).toHaveText('999 / 999 caracteres')
  const tip = await page.getByRole('tooltip').boundingBox()
  const box = await area.boundingBox()
  expect(tip!.y).toBeGreaterThan(box!.y + box!.height)
  await button.click()
  await expect(button).toBeDisabled()
  await expect(button).toHaveClass('done')
  await expect(page.getByRole('status')).toHaveCSS('background-color', 'rgb(220, 252, 231)')
  await area.fill('Otro mensaje')
  await expect(button).toBeEnabled()
  await expect(page.getByRole('status')).toBeEmpty()
})

