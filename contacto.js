document.querySelectorAll('.lease-contact form').forEach(form => {
  const fields = [...form.querySelectorAll('input, textarea')]
  const message = form.elements.mensaje
  const tip = form.querySelector('[role="tooltip"]')
  const status = form.querySelector('output')
  const button = form.querySelector('button')
  const counter = form.querySelector('#char-count')
  const limit = message.maxLength
  let timer

  function resetButton() {
    clearTimeout(timer)
    button.classList.remove('flying', 'done')
    button.disabled = false
    status.value = ''
  }

  function finish() {
    button.classList.replace('flying', 'done')
    status.value = 'Gracias por contactarnos'
    timer = setTimeout(() => {
      button.classList.remove('done')
      button.disabled = false
    }, 2200)
  }

  form.noValidate = true

  function validate(field) {
    let error = ''
    if (!field.value.trim()) {
      error = {
        nombre: 'Escribe tu nombre.',
        email: 'Escribe tu correo electrónico.',
        mensaje: 'Escribe un mensaje.'
      }[field.name]
    } else if (field === message && message.value.length > limit) {
      error = 'Reduce el mensaje a 999 caracteres como máximo.'
    } else if (field.type === 'email' &&
      (field.validity.typeMismatch || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(field.value))) {
      error = 'Usa un correo válido, como nombre@empresa.com.'
    }
    field.setAttribute('aria-invalid', String(Boolean(error)))
    form.querySelector('#' + field.id + '-error').textContent = error
    return !error
  }

  fields.forEach(field => {
    field.addEventListener('input', () => {
      resetButton()
      if (field === message) {
        const count = message.value.length
        counter.textContent = count + ' / ' + limit + ' caracteres'
        if (count > limit) return validate(field)
      }
      if (field.hasAttribute('aria-invalid')) validate(field)
    })
  })

  message.addEventListener('input', () => { tip.hidden = !message.value.length })
  message.addEventListener('blur', () => { tip.hidden = true })
  message.addEventListener('keydown', event => {
    if (event.key === 'Escape') tip.hidden = true
  })

  form.addEventListener('submit', event => {
    event.preventDefault()
    if (button.disabled) return
    const invalid = fields.filter(field => !validate(field))
    if (invalid.length) {
      invalid[0].focus()
      return
    }
    // Simulación local hasta conectar el endpoint PHP.
    tip.hidden = true
    button.disabled = true
    button.classList.add('flying')
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) finish()
    else timer = setTimeout(finish, 1350)
  })
})


