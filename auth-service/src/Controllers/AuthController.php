<?php

namespace App\Controllers;

use App\Services\AuthService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class AuthController
{
    public function __construct(private AuthService $service)
    {
    }

    public function login(Request $request, Response $response): Response
    {
        $payload = $request->getParsedBody() ?? [];
        $username = $payload['username'] ?? '';
        $password = $payload['password'] ?? '';

        if (!$username || !$password) {
            $response->getBody()->write(json_encode(['error' => 'Credenciais obrigatórias']));
            return $response->withStatus(400)->withHeader('Content-Type', 'application/json');
        }

        $token = $this->service->attemptLogin($username, $password);
        if (!$token) {
            $response->getBody()->write(json_encode(['error' => 'Usuário ou senha inválidos']));
            return $response->withStatus(401)->withHeader('Content-Type', 'application/json');
        }

        $response->getBody()->write(json_encode($token));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function verify(Request $request, Response $response): Response
    {
        $authHeader = $request->getHeaderLine('Authorization');
        if (!preg_match('/^Bearer\s+(.+)$/i', $authHeader, $matches)) {
            return $response->withStatus(401);
        }

        $token = $matches[1];
        $decoded = $this->service->verify($token);
        if (!$decoded) {
            return $response->withStatus(401);
        }

        $body = json_encode([
            'valid' => true,
            'sub' => $decoded['sub'] ?? null,
            'roles' => $decoded['roles'] ?? [],
            'exp' => $decoded['exp'] ?? null,
        ]);

        $response->getBody()->write($body);
        return $response->withHeader('Content-Type', 'application/json');
    }
}
