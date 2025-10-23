<?php

namespace App\Services;

use App\Repositories\InventoryMovementRepository;

class InventoryMovementService
{
    public function __construct(private InventoryMovementRepository $repository)
    {
    }

    public function listByProduct(int $productId): array
    {
        return array_map(
            static fn($movement) => $movement->toArray(),
            $this->repository->listByProduct($productId)
        );
    }

    public function listRecent(int $limit = 25): array
    {
        return array_map(
            static fn($movement) => $movement->toArray(),
            $this->repository->listRecent($limit)
        );
    }

    public function record(array $payload): array
    {
        $movement = $this->repository->record($payload);
        return $movement->toArray();
    }
}
