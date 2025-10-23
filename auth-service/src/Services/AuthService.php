<?php

namespace App\Services;

use Firebase\JWT\JWT;
use Firebase\JWT\Key;
use RuntimeException;

class AuthService
{
    private string $privateKey;
    private string $publicKey;
    private string $issuer;
    private string $audience;
    private int $ttl;

    /**
     * @var array<string, array{password: string, roles: string[]}>
     */
    private array $users;

    public function __construct()
    {
        $this->privateKey = file_get_contents($_ENV['JWT_PRIVATE_KEY_PATH']);
        $this->publicKey = file_get_contents($_ENV['JWT_PUBLIC_KEY_PATH']);
        $this->issuer = $_ENV['JWT_ISSUER'] ?? 'oficina-auth';
        $this->audience = $_ENV['JWT_AUDIENCE'] ?? 'oficina-api';
        $this->ttl = (int)($_ENV['JWT_TTL_SECONDS'] ?? 3600);

        $this->users = [
            'admin' => [
                'password' => password_hash('admin123', PASSWORD_BCRYPT),
                'roles' => ['admin'],
            ],
            'atendente' => [
                'password' => password_hash('oficina', PASSWORD_BCRYPT),
                'roles' => ['atendimento'],
            ],
            'financeiro' => [
                'password' => password_hash('finance', PASSWORD_BCRYPT),
                'roles' => ['financeiro'],
            ],
        ];
    }

    public function attemptLogin(string $username, string $password): ?array
    {
        $user = $this->users[$username] ?? null;
        if (!$user || !password_verify($password, $user['password'])) {
            return null;
        }

        $now = time();
        $payload = [
            'iss' => $this->issuer,
            'sub' => $username,
            'aud' => $this->audience,
            'iat' => $now,
            'exp' => $now + $this->ttl,
            'roles' => $user['roles'],
        ];

        $token = JWT::encode($payload, $this->privateKey, 'RS256');

        return [
            'token' => $token,
            'expiresIn' => $this->ttl,
            'tokenType' => 'Bearer',
        ];
    }

    public function verify(string $token): ?array
    {
        try {
            $decoded = JWT::decode($token, new Key($this->publicKey, 'RS256'));
            return (array)$decoded;
        } catch (\Throwable) {
            return null;
        }
    }

    public function decodeOrFail(string $token): array
    {
        $decoded = $this->verify($token);
        if (!$decoded) {
            throw new RuntimeException('Token inválido');
        }

        return $decoded;
    }
}
