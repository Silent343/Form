# Formulario de contacto

El formulario usa HTML, CSS y JavaScript puro. PHP 8.4 valida cada solicitud y guarda el contacto en MySQL 8.4 con una consulta preparada. Al confirmarse el registro, se vacían los campos y el contador vuelve a cero. Si el envío falla, el formulario conserva los datos para reintentar.

## Ejecutar en local

Necesitas Docker con Compose y contenedores Linux. Desde la raíz del proyecto, crea una contraseña local **solo la primera vez**. En PowerShell puedes usar este comando.

~~~powershell
if (!(Test-Path .env)) { "DB_PASSWORD=$([guid]::NewGuid().ToString('N'))" | Set-Content .env -Encoding ascii }
~~~

En otros sistemas, crea un archivo `.env` con una línea `DB_PASSWORD=tu_clave_aleatoria`. Usa una clave propia y conserva el archivo mientras utilices el mismo volumen de MySQL.

~~~sh
docker compose up -d --build --wait
~~~

Abre [el formulario local](http://127.0.0.1:8080/). La API necesita el servidor HTTP. El servidor integrado de PHP está configurado para desarrollo local.

Al inicializar el volumen, MySQL ejecuta [el esquema](database/001_contactos.sql) y crea la tabla `contactos` con `id`, `nombre`, `email`, `mensaje` y `fecha_envio`. El puerto de MySQL queda dentro de la red de Compose. Para detener los servicios y conservar los registros, ejecuta `docker compose down`.

## Registrar un contacto

Envía JSON mediante `POST /api/contactos.php`.

~~~json
{
  "nombre": "Ana",
  "email": "ana@example.org",
  "mensaje": "Quisiera consultar la disponibilidad de equipos."
}
~~~

Los tres campos son obligatorios. El nombre admite 120 caracteres, el correo 254 y el mensaje 999. El límite sigue la medición de HTML en unidades UTF-16. El servidor responde con un objeto JSON que contiene la propiedad `mensaje`.

| Estado | Significado |
| --- | --- |
| 201 | Contacto guardado |
| 400 | JSON incorrecto |
| 405 | Método no admitido |
| 415 | Se requiere application/json |
| 422 | Datos inválidos |
| 503 | Falló el guardado |

## Organización del código

- [Dominio](src/Domain) define el contacto, sus reglas y el contrato del repositorio.
- [Aplicación](src/Application) coordina el registro mediante ese contrato.
- [Infraestructura](src/Infrastructure) implementa el repositorio con PDO y MySQL.
- [Entrada HTTP](public/api/contactos.php) interpreta la solicitud, conecta las dependencias y devuelve JSON.
- [Interfaz](public/contacto.js) administra la validación visual y el estado del botón. El [cliente HTTP](public/api-contactos.js) se ocupa de la comunicación con PHP.

## Pruebas

Con los servicios activos, Node.js 22 y npm, ejecuta desde la raíz del proyecto lo siguiente.

~~~sh
npm ci
npx playwright install chromium
npm test
~~~

Las [pruebas de interfaz](tests/contacto.spec.ts) simulan respuestas para comprobar el diseño móvil y de escritorio, el límite del mensaje, la limpieza de campos y el reintento. Las [pruebas de integración](tests/integracion.spec.ts) utilizan PHP y MySQL reales. La prueba de guardado usa un correo único y elimina ese contacto al finalizar.
