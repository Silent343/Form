<?php
declare(strict_types=1);

namespace Formulario\Domain;

interface RepositorioContactos
{
    public function guardar(Contacto $contacto): void;
}
