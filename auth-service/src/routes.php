<?php

use App\Controllers\AuthController;
use App\Services\AuthService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\App;

return function (App $app): void {
    $controller = new AuthController(new AuthService());

    $app->get('/', function (Request $request, Response $response) {
        $response->getBody()->write(json_encode(['auth' => 'online']));
        return $response->withHeader('Content-Type', 'application/json');
    });

    $app->post('/login', [$controller, 'login']);
    $app->get('/verify', [$controller, 'verify']);
};
