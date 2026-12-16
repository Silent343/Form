<?php
declare(strict_types=1);

use Formulario\Application\RegistrarContacto;
use Formulario\Infrastructure\RepositorioContactosMySql;

require_once __DIR__ . '/../../src/Domain/Contacto.php';
require_once __DIR__ . '/../../src/Domain/RepositorioContactos.php';
require_once __DIR__ . '/../../src/Application/RegistrarContacto.php';
require_once __DIR__ . '/../../src/Infrastructure/RepositorioContactosMySql.php';

function responder(int $estado, string $mensaje): never
{
    header('Content-Type: application/json; charset=utf-8');
    http_response_code($estado);
    exit(json_encode(['mensaje' => $mensaje]));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    responder(405, 'Usa POST para enviar el formulario.');
}

if (strtolower(trim(explode(';', $_SERVER['CONTENT_TYPE'] ?? '')[0])) !== 'application/json') {
    responder(415, 'Se requiere JSON.');
}

try {
    $datos = json_decode(file_get_contents('php://input'), true, 8, JSON_THROW_ON_ERROR);
    foreach (['nombre', 'email', 'mensaje'] as $campo) {
        if (!is_string($datos[$campo] ?? null)) {
            responder(422, "Completa el campo $campo.");
        }
    }

    $conexion = new PDO(
        'mysql:host=db;dbname=formulario;charset=utf8mb4',
        'formulario',
        getenv('DB_PASSWORD'),
        [PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
    );
    $registrar = new RegistrarContacto(new RepositorioContactosMySql($conexion));
    $registrar->ejecutar($datos['nombre'], $datos['email'], $datos['mensaje']);
    responder(201, 'Gracias por contactarnos');
} catch (JsonException) {
    responder(400, 'El JSON no es válido.');
} catch (InvalidArgumentException $error) {
    responder(422, $error->getMessage());
} catch (PDOException $error) {
    error_log('Error de persistencia: ' . $error->getCode());
    responder(503, 'No pudimos guardar tu mensaje. Inténtalo nuevamente.');
}
