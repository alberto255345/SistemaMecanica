<?php

namespace App\Services;

use App\Repositories\AccountReceivableRepository;

class AccountReceivableService
{
    public function __construct(private AccountReceivableRepository $repository)
    {
    }

    public function list(): array
    {
        return array_map(
            static fn($ar) => $ar->toArray(),
            $this->repository->listAll()
        );
    }

    public function create(array $payload): array
    {
        $ar = $this->repository->create($payload);
        return $ar->toArray();
    }
}
