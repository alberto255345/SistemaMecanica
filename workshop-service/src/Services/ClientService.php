<?php

namespace App\Services;

use App\Repositories\ClientRepository;

class ClientService
{
    public function __construct(private ClientRepository $repository)
    {
    }

    public function list(): array
    {
        return array_map(
            static fn($client) => $client->toArray(),
            $this->repository->listAll()
        );
    }

    public function create(array $payload): array
    {
        $client = $this->repository->create($payload);
        return $client->toArray();
    }
}
