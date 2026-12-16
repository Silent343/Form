# Formulario de contacto

Segunda parte de la prueba técnica. El formulario permite registrar consultas desde un navegador móvil o de escritorio. El servidor valida los datos y guarda cada mensaje en MySQL.

| Entrega | Enlace o estado |
| --- | --- |
| Código fuente | [Silent343/Form en GitHub](https://github.com/Silent343/Form/tree/develop) |
| Versión pública | [Abrir el formulario en Railway](https://form-production-6b86691c.up.railway.app/) |
| Versión local | [Abrir el formulario](http://127.0.0.1:8080/) después de iniciar Docker Compose |
| Primera parte de la prueba | [Inventario de equipos en GitHub](https://github.com/Silent343/Excel-Code-Filter-/tree/develop) |

## Tecnologías

| Componente | Tecnologías y función |
| --- | --- |
| Interfaz | HTML5, CSS y JavaScript puro para el diseño adaptable, las validaciones y el envío con Fetch |
| API | PHP 8.4 y PDO para validar solicitudes y ejecutar consultas preparadas |
| Persistencia | MySQL 8.4 con un volumen de Docker para conservar los mensajes |
| Entorno local | Docker Compose para iniciar el servidor PHP y la base de datos |
| Pruebas | Playwright, TypeScript y Node.js 22 |

## Ejecutar en local

Necesitas Git y Docker con Compose y contenedores Linux. Inicia Docker antes de continuar. PHP y MySQL se ejecutan en contenedores. Node.js solo es necesario para las pruebas automatizadas.

### 1. Clonar el repositorio

~~~sh
git clone --branch develop https://github.com/Silent343/Form.git
cd Form
~~~

### 2. Configurar la contraseña de MySQL

Desde la raíz del proyecto, crea una contraseña local **solo la primera vez**. En PowerShell puedes usar este comando.

~~~powershell
if (!(Test-Path .env)) { "DB_PASSWORD=$([guid]::NewGuid().ToString('N'))" | Set-Content .env -Encoding ascii }
~~~

En otros sistemas, crea un archivo `.env` con una línea `DB_PASSWORD=tu_clave_aleatoria`. Usa una clave propia y conserva el archivo mientras utilices el mismo volumen de MySQL.

### 3. Iniciar los servicios

~~~sh
docker compose up -d --build --wait
~~~

Abre [el formulario local](http://127.0.0.1:8080/). La API necesita el servidor HTTP. Apache sirve únicamente el directorio public.

Al inicializar el volumen, MySQL ejecuta [el esquema](database/001_contactos.sql) y crea la tabla `contactos` con `id`, `nombre`, `email`, `mensaje` y `fecha_envio`. El puerto de MySQL queda dentro de la red de Compose. Para detener los servicios y conservar los registros, ejecuta `docker compose down`.

## Comprobar el funcionamiento

1. Pulsa **Enviar** con los campos vacíos y comprueba que aparezcan errores en rojo. Prueba también con un correo sin dominio.
2. Introduce un nombre y un correo válido. Al escribir en **Mensaje**, comprueba que aparezcan el aviso «No compartas datos sensibles» y el contador de 999 caracteres.
3. Envía la consulta. Cuando MySQL confirme el registro, verás «Gracias por contactarnos», los campos vacíos y el contador en cero. Si falla el envío, los datos permanecen en el formulario.
4. Para verificar el registro, ejecuta este comando desde la raíz del proyecto. Abre el cliente de MySQL dentro del contenedor.

~~~sh
docker compose exec db mysql -u formulario -p formulario
~~~

Introduce el valor de `DB_PASSWORD` del archivo `.env`. Cuando aparezca `mysql>`, consulta los cinco registros más recientes.

~~~sql
SELECT id, nombre, email, mensaje, fecha_envio
FROM contactos
ORDER BY id DESC
LIMIT 5;
~~~

Escribe `exit;` para salir del cliente.

## API de contactos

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

## Despliegue en Railway

1. Crea un servicio MySQL y otro servicio conectado al repositorio de GitHub. Usa la raíz del repositorio como contexto del Dockerfile.
2. En el servicio web configura estas referencias mediante **Variables → Raw Editor**. Si el servicio de base de datos tiene otro nombre, sustituye `MySQL` por ese nombre.

~~~dotenv
PORT=8080
MYSQLHOST=${{MySQL.MYSQLHOST}}
MYSQLPORT=${{MySQL.MYSQLPORT}}
MYSQLUSER=${{MySQL.MYSQLUSER}}
MYSQLPASSWORD=${{MySQL.MYSQLPASSWORD}}
MYSQLDATABASE=${{MySQL.MYSQLDATABASE}}
~~~

3. Despliega y comprueba que el registro muestre «Tabla contactos disponible». El arranque ejecuta el esquema con `CREATE TABLE IF NOT EXISTS` antes de iniciar Apache.
4. En el servicio web genera un dominio público para el puerto 8080. Mantén MySQL en la red privada.
5. Abre el dominio, envía un mensaje de prueba y verifica el registro en la tabla `contactos`.
