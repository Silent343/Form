<?php
declare(strict_types=1);

$host = getenv('MYSQLHOST') ?: 'db';
$puerto = getenv('MYSQLPORT') ?: '3306';
$base = getenv('MYSQLDATABASE') ?: 'formulario';

return new PDO(
    "mysql:host=$host;port=$puerto;dbname=$base;charset=utf8mb4",
    getenv('MYSQLUSER') ?: 'formulario',
    getenv('MYSQLPASSWORD') ?: getenv('DB_PASSWORD'),
    [PDO::ATTR_EMULATE_PREPARES => false, PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION]
);
