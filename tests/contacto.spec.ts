import { test, expect } from '@playwright/test'
test.use({ baseURL: 'http://127.0.0.1:8080' })

test.beforeEach(async ({ page }) => {
  await page.route('**/api/contactos.php', route => route.fulfill({
    status: 201, json: { mensaje: 'Gracias por contactarnos' }
  }))
})

for (const width of [320, 390, 768, 1280]) {
  test('Contacto a ' + width + 'px', async ({ page }) => {
    await page.setViewportSize({ width, height: 800 })
    await page.goto('/')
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
  await page.goto('/')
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
  for (const campo of await page.locator('input, textarea').all()) {
    await expect(campo).toHaveValue('')
  }
  await expect(page.locator('#char-count')).toHaveText('0 / 999 caracteres')
  await area.fill('Otro mensaje')
  await expect(button).toBeEnabled()
  await expect(page.getByRole('status')).toBeEmpty()
})

test('Conserva los datos si falla el guardado y permite reintentar', async ({ page }) => {
  await page.route('**/api/contactos.php', route => route.fulfill({
    status: 503, json: { mensaje: 'Inténtalo nuevamente.' }
  }), { times: 1 })
  await page.goto('/')
  await page.locator('[name=nombre]').fill('Ana')
  await page.locator('[name=email]').fill('ana@example.org')
  await page.locator('textarea').fill('Consulta')
  const boton = page.getByRole('button')
  await boton.click()
  await expect(page.getByRole('status')).toHaveText('Inténtalo nuevamente.')
  await expect(page.locator('textarea')).toHaveValue('Consulta')
  await boton.click()
  await expect(page.getByRole('status')).toHaveText('Gracias por contactarnos')
})
