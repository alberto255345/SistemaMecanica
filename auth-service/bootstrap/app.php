<?php

use Dotenv\Dotenv;
use Slim\Factory\AppFactory;

require_once __DIR__ . '/../vendor/autoload.php';

if (file_exists(__DIR__ . '/../.env')) {
    Dotenv::createImmutable(__DIR__ . '/../')->safeLoad();
}

$app = AppFactory::create();
$app->addBodyParsingMiddleware();
$app->addErrorMiddleware(
    displayErrorDetails: filter_var($_ENV['APP_DEBUG'] ?? '1', FILTER_VALIDATE_BOOL),
    logErrors: true,
    logErrorDetails: true
);

(require __DIR__ . '/../src/routes.php')($app);

return $app;
