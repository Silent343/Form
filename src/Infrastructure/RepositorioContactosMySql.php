<?php
declare(strict_types=1);

namespace Formulario\Infrastructure;

use Formulario\Domain\Contacto;
use Formulario\Domain\RepositorioContactos;
use PDO;

final readonly class RepositorioContactosMySql implements RepositorioContactos
{
    public function __construct(private PDO $conexion) {}

    public function guardar(Contacto $contacto): void
    {
        $consulta = $this->conexion->prepare(
            'INSERT INTO contactos (nombre, email, mensaje) VALUES (:nombre, :email, :mensaje)'
        );
        $consulta->execute([
            'nombre' => $contacto->nombre,
            'email' => $contacto->email,
            'mensaje' => $contacto->mensaje,
        ]);
    }
}
