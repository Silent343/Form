import { test, expect } from '@playwright/test'
import { randomUUID } from 'node:crypto'
import { execFileSync } from 'node:child_process'

test.use({ baseURL: 'http://127.0.0.1:8080' })
if (process.env.CONTACT_CHROME) test.use({ channel: 'chrome' })

function consultar(sql: string) {
  return execFileSync('docker', [
    'compose', 'exec', '-T', 'db', 'sh', '-c',
    'MYSQL_PWD="$MYSQL_PASSWORD" mysql --default-character-set=utf8mb4 -N -uformulario formulario'
  ], { input: sql, encoding: 'utf8' }).trim()
}

test('Valida los datos en PHP sin depender del navegador', async ({ request }) => {
  const ruta = '/api/contactos.php'
  expect((await request.get(ruta)).status()).toBe(405)
  const valido = { nombre: 'Ana', email: 'ana@example.org', mensaje: 'Hola' }
  for (const cambio of [{ nombre: '   ' }, { email: 'ana@' }, { mensaje: ' ' },
    { mensaje: 'x'.repeat(1000) }, { nombre: [] }]) {
    const respuesta = await request.post(ruta, { data: { ...valido, ...cambio } })
    expect(respuesta.status()).toBe(422)
  }
})

test('Guarda un solo contacto y vacía el formulario', async ({ page }) => {
  const email = randomUUID() + '@example.org'
  const filtro = "WHERE email = '" + email + "'"
  try {
    await page.goto('/')
    await page.locator('[name=nombre]').fill("Ana D'Ávila")
    await page.locator('[name=email]').fill(email)
    await page.locator('textarea').fill('Información 📩')
    await page.getByRole('button').click()
    await expect(page.getByRole('status')).toHaveText('Gracias por contactarnos')
    await expect(page.locator('textarea')).toHaveValue('')
    const fila = consultar('SELECT nombre, mensaje, fecha_envio IS NOT NULL FROM contactos ' + filtro)
    expect(fila).toBe("Ana D'Ávila\tInformación 📩\t1")
  } finally {
    consultar('DELETE FROM contactos ' + filtro)
  }
})
