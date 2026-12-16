export async function registrarContacto(url, datos) {
  const respuesta = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(datos),
    signal: AbortSignal.timeout(15000)
  })
  const resultado = await respuesta.json()
  if (![201, 422, 503].includes(respuesta.status) || !resultado.mensaje) {
    throw new Error('Respuesta inesperada del servidor')
  }
  return { guardado: respuesta.status === 201, mensaje: resultado.mensaje }
}
