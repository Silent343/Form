<?php
declare(strict_types=1);

namespace Formulario\Application;

use Formulario\Domain\Contacto;
use Formulario\Domain\RepositorioContactos;

final readonly class RegistrarContacto
{
    public function __construct(private RepositorioContactos $contactos) {}

    public function ejecutar(string $nombre, string $email, string $mensaje): void
    {
        $this->contactos->guardar(new Contacto($nombre, $email, $mensaje));
    }
}
