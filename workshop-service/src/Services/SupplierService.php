<?php

namespace App\Services;

use App\Repositories\SupplierRepository;
use App\Repositories\SupplierHistoryRepository;
use App\Entities\SupplierHistory;

class SupplierService
{
    public function __construct(
        private SupplierRepository $repository,
        private SupplierHistoryRepository $historyRepository
    ) {
    }

    public function list(): array
    {
        return array_map(static fn($supplier) => $supplier->toArray(), $this->repository->listAll());
    }

    public function create(array $payload): array
    {
        $supplier = $this->repository->create($payload);
        
        // Log creation
        $this->logHistory($supplier, 'create', [
            'after' => $supplier->toArray()
        ]);
        
        return $supplier->toArray();
    }

    public function update(int $id, array $payload): array
    {
        $supplier = $this->repository->find($id);
        if (!$supplier) {
            throw new \RuntimeException('Fornecedor não encontrado');
        }

        $before = $supplier->toArray();

        // Update fields
        if (isset($payload['name'])) {
            $supplier->setName($payload['name']);
        }

        if (isset($payload['document'])) {
            $supplier->setDocument($payload['document']);
        }

        if (isset($payload['email'])) {
            $supplier->setEmail($payload['email']);
        }

        if (isset($payload['phone'])) {
            $supplier->setPhone($payload['phone']);
        }

        if (isset($payload['address'])) {
            $supplier->setAddress($payload['address']);
        }

        $this->repository->save($supplier);

        // Log update
        $this->logHistory($supplier, 'update', [
            'before' => $before,
            'after' => $supplier->toArray()
        ]);

        return $supplier->toArray();
    }

    public function history(int $id): array
    {
        $supplier = $this->repository->find($id);
        if (!$supplier) {
            throw new \RuntimeException('Fornecedor não encontrado');
        }

        $history = $this->historyRepository->findBySupplierId($id);
        return array_map(
            static fn($entry) => $entry->toArray(),
            $history
        );
    }

    private function logHistory($supplier, string $action, array $payload): void
    {
        $history = new SupplierHistory($supplier, $action, $payload);
        $this->historyRepository->save($history);
    }
}
