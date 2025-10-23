<?php

use Doctrine\ORM\EntityManager;
use Doctrine\ORM\ORMSetup;
use Dotenv\Dotenv;
use Symfony\Component\Cache\Adapter\ArrayAdapter;

require_once __DIR__ . '/../vendor/autoload.php';

$dotenv = Dotenv::createImmutable(__DIR__ . '/../');
$dotenv->safeLoad();

$isDevMode = filter_var($_ENV['APP_DEBUG'] ?? '1', FILTER_VALIDATE_BOOL);
$proxyDir = __DIR__ . '/../var/cache/doctrine/proxy';
$cache = new ArrayAdapter();
$config = ORMSetup::createAttributeMetadataConfiguration(
    paths: [__DIR__ . '/../src/Entities'],
    isDevMode: $isDevMode,
    proxyDir: $proxyDir,
    cache: $cache
);
$config->setAutoGenerateProxyClasses($isDevMode);

$connectionParams = [
    'driver' => 'pdo_mysql',
    'host' => $_ENV['DB_HOST'] ?? '127.0.0.1',
    'user' => $_ENV['DB_USER'] ?? 'root',
    'password' => $_ENV['DB_PASS'] ?? '',
    'dbname' => $_ENV['DB_NAME'] ?? 'financeiro',
    'charset' => 'utf8mb4',
];

if (!is_dir($proxyDir)) {
    mkdir($proxyDir, 0777, true);
}

return static function () use ($config, $connectionParams): EntityManager {
    return EntityManager::create($connectionParams, $config);
};
