<?php
declare(strict_types=1);

namespace Formulario\Domain;

use InvalidArgumentException;

final readonly class Contacto
{
    public string $nombre;
    public string $email;
    public string $mensaje;

    public function __construct(string $nombre, string $email, string $mensaje)
    {
        $this->nombre = self::texto($nombre, 120, 'nombre');
        $this->mensaje = self::texto($mensaje, 999, 'mensaje');
        $this->email = self::texto($email, 254, 'email');

        if (!filter_var($this->email, FILTER_VALIDATE_EMAIL)) {
            throw new InvalidArgumentException('El correo electrónico no es válido.');
        }
    }

    private static function texto(string $valor, int $maximo, string $campo): string
    {
        // maxlength de HTML mide unidades UTF-16, incluso para emojis.
        $longitud = strlen(mb_convert_encoding($valor, 'UTF-16LE', 'UTF-8')) / 2;
        if (!preg_match('/\S/u', $valor) || $longitud > $maximo) {
            throw new InvalidArgumentException("Completa el campo $campo con un máximo de $maximo caracteres.");
        }

        return trim($valor);
    }
}
