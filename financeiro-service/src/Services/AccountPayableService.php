<?php

namespace App\Services;

use App\Repositories\AccountPayableRepository;

class AccountPayableService
{
    public function __construct(private AccountPayableRepository $repository)
    {
    }

    public function list(): array
    {
        return array_map(
            static fn($ap) => $ap->toArray(),
            $this->repository->listAll()
        );
    }

    public function create(array $payload): array
    {
        $ap = $this->repository->create($payload);
        return $ap->toArray();
    }
}
