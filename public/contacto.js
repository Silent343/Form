import { registrarContacto } from './api-contactos.js'

const formulario = document.querySelector('.contact-form form')
const campos = [...formulario.querySelectorAll('input, textarea')]
const mensaje = formulario.elements.mensaje
const ayuda = formulario.querySelector('[role="tooltip"]')
const estado = formulario.querySelector('output')
const boton = formulario.querySelector('button')
const contador = formulario.querySelector('#char-count')
let temporizador

function validar(campo) {
  let error = ''
  if (!campo.value.trim()) {
    error = {
      nombre: 'Escribe tu nombre.',
      email: 'Escribe tu correo electrónico.',
      mensaje: 'Escribe un mensaje.'
    }[campo.name]
  } else if (campo.type === 'email' &&
    (campo.validity.typeMismatch || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(campo.value))) {
    error = 'Usa un correo válido, como nombre@empresa.com.'
  }
  campo.setAttribute('aria-invalid', String(Boolean(error)))
  document.getElementById(campo.id + '-error').textContent = error
  return !error
}

function actualizarContador() {
  contador.textContent = mensaje.value.length + ' / ' + mensaje.maxLength + ' caracteres'
}

function habilitarBoton() {
  clearTimeout(temporizador)
  boton.classList.remove('done', 'flying')
  boton.disabled = false
}

function confirmar(texto) {
  formulario.reset()
  campos.forEach(campo => campo.removeAttribute('aria-invalid'))
  actualizarContador()
  boton.classList.replace('flying', 'done')
  estado.value = texto
  temporizador = setTimeout(habilitarBoton, 2200)
}

function mostrarError(texto) {
  habilitarBoton()
  estado.classList.add('error')
  estado.value = texto
}

async function enviar(evento) {
  evento.preventDefault()
  if (boton.disabled) return
  const invalidos = campos.filter(campo => !validar(campo))
  if (invalidos.length) {
    invalidos[0].focus()
    return
  }

  const datos = Object.fromEntries(new FormData(formulario))
  ayuda.hidden = true
  estado.value = ''
  estado.classList.remove('error')
  boton.disabled = true
  campos.forEach(campo => { campo.readOnly = true })
  boton.classList.add('flying')
  const animaciones = boton.getAnimations({ subtree: true }).map(animacion => animacion.finished)

  try {
    const resultado = await registrarContacto(formulario.action, datos)
    if (!resultado.guardado) return mostrarError(resultado.mensaje)
    await Promise.allSettled(animaciones)
    confirmar(resultado.mensaje)
  } catch {
    mostrarError('No se pudo confirmar el envío. Revisa tu conexión e inténtalo nuevamente.')
  } finally {
    campos.forEach(campo => { campo.readOnly = false })
  }
}

formulario.noValidate = true
formulario.addEventListener('submit', enviar)
formulario.addEventListener('input', ({ target }) => {
  habilitarBoton()
  estado.value = ''
  if (target === mensaje) {
    actualizarContador()
    ayuda.hidden = !mensaje.value.length
  }
  if (target.hasAttribute('aria-invalid')) validar(target)
})
mensaje.addEventListener('blur', () => { ayuda.hidden = true })
mensaje.addEventListener('keydown', evento => {
  if (evento.key === 'Escape') ayuda.hidden = true
})
