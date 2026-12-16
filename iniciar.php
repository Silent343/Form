<?php
declare(strict_types=1);

for ($intento = 1; $intento <= 15; $intento++) {
    try {
        $conexion = require __DIR__ . '/src/Infrastructure/conexion.php';
        $conexion->exec(file_get_contents(__DIR__ . '/database/001_contactos.sql'));
        echo "Tabla contactos disponible.", PHP_EOL;
        exit(0);
    } catch (PDOException $error) {
        error_log('MySQL no disponible. Código: ' . $error->getCode());
        sleep(2);
    }
}
exit(1);
