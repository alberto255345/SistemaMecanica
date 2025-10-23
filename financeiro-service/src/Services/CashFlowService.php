<?php

namespace App\Services;

use App\Repositories\CashFlowRepository;

class CashFlowService
{
    public function __construct(private CashFlowRepository $repository)
    {
    }

    public function list(int $limit = 50): array
    {
        return array_map(
            static fn($entry) => $entry->toArray(),
            $this->repository->listRecent($limit)
        );
    }

    public function record(array $payload): array
    {
        $entry = $this->repository->record($payload);
        return $entry->toArray();
    }
}
