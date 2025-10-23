<?php

namespace App\Services;

use App\Repositories\ServiceOrderRepository;
use RuntimeException;

class ServiceOrderService
{
    public function __construct(private ServiceOrderRepository $repository)
    {
    }

    public function list(): array
    {
        return array_map(
            static fn($order) => $order->toArray(),
            $this->repository->listAll()
        );
    }

    public function create(array $payload): array
    {
        $order = $this->repository->create($payload);
        return $order->toArray();
    }

    public function find(int $id): array
    {
        $order = $this->repository->find($id);
        if (!$order) {
            throw new RuntimeException('Ordem de serviço não encontrada');
        }

        return $order->toArray();
    }

    public function updateStatus(int $id, string $status): array
    {
        $order = $this->repository->find($id);
        if (!$order) {
            throw new RuntimeException('Ordem de serviço não encontrada');
        }

        $updated = $this->repository->updateStatus($order, $status);
        return $updated->toArray();
    }

    public function findByNumber(string $number): ?array
    {
        $order = $this->repository->findByNumber($number);
        return $order?->toArray();
    }
}
