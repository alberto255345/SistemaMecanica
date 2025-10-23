<?php

namespace App\Repositories;

use App\Entities\Client;
use App\Entities\Quote;
use App\Entities\ServiceOrder;
use App\Entities\Vehicle;
use DateTimeImmutable;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;
use RuntimeException;

class QuoteRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(Quote::class);
    }

    /**
     * @return Quote[]
     */
    public function listAll(?string $status = null): array
    {
        $criteria = $status ? ['status' => $status] : [];
        return $this->repository->findBy($criteria, ['createdAt' => 'DESC']);
    }

    public function find(int $id): ?Quote
    {
        return $this->repository->find($id);
    }

    public function create(array $payload): Quote
    {
        $client = $this->entityManager->find(Client::class, (int)$payload['clientId']);
        if (!$client) {
            throw new RuntimeException('Cliente não encontrado');
        }

        $vehicle = $this->entityManager->find(Vehicle::class, (int)$payload['vehicleId']);
        if (!$vehicle) {
            throw new RuntimeException('Veículo não encontrado');
        }

        $items = $payload['items'] ?? [];
        if (!is_array($items) || count($items) === 0) {
            throw new RuntimeException('Informe ao menos um item no orçamento');
        }

        $totals = $payload['totals'] ?? $this->calculateTotals($items);

        $quote = (new Quote())
            ->setNumber($payload['number'] ?? $this->generateNumber())
            ->setClient($client)
            ->setVehicle($vehicle)
            ->setStatus($payload['status'] ?? 'draft')
            ->setItems($items)
            ->setTotals($totals)
            ->setNotes($payload['notes'] ?? null);

        if (!empty($payload['validityAt'])) {
            $quote->setValidityAt(new DateTimeImmutable($payload['validityAt']));
        }

        $this->entityManager->persist($quote);
        $this->entityManager->flush();

        return $quote;
    }

    public function attachServiceOrder(Quote $quote, ServiceOrder $order): void
    {
        $quote->setServiceOrder($order);
        $quote->setStatus('approved');
        $quote->setApprovedAt(new DateTimeImmutable());
        $this->entityManager->flush();
    }

    public function updateStatus(Quote $quote, string $status): Quote
    {
        $quote->setStatus($status);
        if ($status === 'approved') {
            $quote->setApprovedAt(new DateTimeImmutable());
        } else {
            $quote->setApprovedAt(null);
        }
        $this->entityManager->flush();
        return $quote;
    }

    private function generateNumber(): string
    {
        return 'COT-' . date('Ymd') . '-' . substr(uniqid(), -5);
    }

    private function calculateTotals(array $items): array
    {
        $subtotal = 0.0;
        foreach ($items as $item) {
            $qty = isset($item['qty']) ? (float)$item['qty'] : 0;
            $unitPrice = isset($item['unitPrice']) ? (float)$item['unitPrice'] : 0;
            $subtotal += $qty * $unitPrice;
        }

        return [
            'subtotal' => $subtotal,
            'discount' => 0,
            'total' => $subtotal
        ];
    }
}
