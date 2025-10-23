<?php

namespace App\Services;

use App\Repositories\SupplierRepository;

class SupplierService
{
    public function __construct(private SupplierRepository $repository)
    {
    }

    public function list(): array
    {
        return array_map(static fn($supplier) => $supplier->toArray(), $this->repository->listAll());
    }

    public function create(array $payload): array
    {
        $supplier = $this->repository->create($payload);
        return $supplier->toArray();
    }
}
