# Formulario de contacto

Formulario adaptable a móviles y escritorio, construido con HTML, CSS y JavaScript puro. Funciona sin instalar dependencias.

**El envío es simulado.** La confirmación indica que los datos pasaron la validación local. El formulario aún no envía ni guarda mensajes.

## Abrir el formulario

Descarga el proyecto o clona el repositorio con Git.

~~~sh
git clone --branch develop https://github.com/Silent343/Form.git
cd Form
~~~

Abre [index.html](index.html) en tu navegador. Puedes probarlo sin conexión.

## Probar la validación

1. Pulsa **Enviar** con los campos vacíos. El primer campo recibe el foco y cada error aparece en rojo.
2. Escribe tu nombre y un correo como `ana@ejemplo.com`. El nombre y el mensaje deben incluir algo más que espacios.
3. Escribe un mensaje. Debajo del campo aparecen el aviso «No compartas datos sensibles» y el contador. El límite es de 999 caracteres, incluidos espacios y saltos de línea.
4. Pulsa **Enviar** para ver la animación del avión y la confirmación «Gracias por contactarnos». Al editar un campo, la confirmación desaparece.

## Pruebas automatizadas

Con Node.js 22 y npm instalados, ejecuta estos comandos desde la raíz del proyecto.

~~~sh
npm ci
npx playwright install chromium
npm test
~~~

Las [pruebas de Playwright](tests/contacto.spec.ts) cubren la validación, la ayuda flotante, el límite de caracteres y la confirmación. Comprueban el diseño en anchos de 320, 390, 768 y 1280 píxeles.

## Organización del proyecto

- [index.html](index.html) contiene los campos, las etiquetas y el avión en SVG.
- [contacto.css](contacto.css) define el diseño adaptable y la animación.
- [contacto.js](contacto.js) controla la validación y el envío simulado.

La rama de integración es `develop`. La rama del formulario es `feature/frontend`. Los mensajes siguen Conventional Commits, por ejemplo `feat(frontend): add contact form validation`.
