<?php

namespace App\Services;

use App\Repositories\QuoteRepository;
use App\Repositories\ServiceOrderRepository;
use RuntimeException;

class QuoteService
{
    public function __construct(
        private QuoteRepository $repository,
        private ServiceOrderRepository $serviceOrderRepository
    ) {
    }

    public function list(?string $status = null): array
    {
        return array_map(static fn($quote) => $quote->toArray(), $this->repository->listAll($status));
    }

    public function create(array $payload): array
    {
        $quote = $this->repository->create($payload);
        return $quote->toArray();
    }

    public function show(int $id): array
    {
        $quote = $this->repository->find($id);
        if (!$quote) {
            throw new RuntimeException('Orçamento não encontrado');
        }

        return $quote->toArray();
    }

    public function updateStatus(int $id, string $status): array
    {
        $quote = $this->repository->find($id);
        if (!$quote) {
            throw new RuntimeException('Orçamento não encontrado');
        }

        $updated = $this->repository->updateStatus($quote, $status);
        return $updated->toArray();
    }

    public function convertToServiceOrder(int $id, array $overrides = []): array
    {
        $quote = $this->repository->find($id);
        if (!$quote) {
            throw new RuntimeException('Orçamento não encontrado');
        }

        $order = $this->serviceOrderRepository->createFromQuote($quote, $overrides);
        $this->repository->attachServiceOrder($quote, $order);

        return [
            'quote' => $quote->toArray(),
            'serviceOrder' => $order->toArray()
        ];
    }
}
