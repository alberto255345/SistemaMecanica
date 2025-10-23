<?php

namespace App\Services;

use App\Repositories\ClientHistoryRepository;
use App\Repositories\ClientRepository;
use RuntimeException;

class ClientService
{
    public function __construct(
        private ClientRepository $repository,
        private ClientHistoryRepository $historyRepository
    ) {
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
        $this->historyRepository->record($client, ['after' => $client->toArray()], 'create');

        return $client->toArray();
    }

    public function update(int $id, array $payload): array
    {
        $client = $this->repository->find($id);
        if (!$client) {
            throw new RuntimeException('Cliente não encontrado');
        }

        $before = $client->toArray();
        $updated = $this->repository->update($client, $payload);
        $after = $updated->toArray();

        $this->historyRepository->record($updated, ['before' => $before, 'after' => $after], 'update');

        return $after;
    }

    public function history(int $id): array
    {
        $client = $this->repository->find($id);
        if (!$client) {
            throw new RuntimeException('Cliente não encontrado');
        }

        return array_map(
            static fn($entry) => $entry->toArray(),
            $this->historyRepository->listForClient($client)
        );
    }
}
