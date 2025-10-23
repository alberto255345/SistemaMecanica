<?php

namespace App\Repositories;

use App\Entities\Client;
use App\Entities\ServiceOrder;
use App\Entities\Vehicle;
use DateTimeImmutable;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;
use RuntimeException;

class ServiceOrderRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(ServiceOrder::class);
    }

    /**
     * @return ServiceOrder[]
     */
    public function listAll(): array
    {
        return $this->repository->findBy([], ['openedAt' => 'DESC']);
    }

    public function find(int $id): ?ServiceOrder
    {
        return $this->repository->find($id);
    }

    public function findByNumber(string $number): ?ServiceOrder
    {
        return $this->repository->findOneBy(['number' => $number]);
    }

    public function create(array $payload): ServiceOrder
    {
        $client = $this->entityManager->find(Client::class, (int)$payload['clientId']);
        if (!$client) {
            throw new RuntimeException('Cliente não encontrado');
        }

        $vehicle = $this->entityManager->find(Vehicle::class, (int)$payload['vehicleId']);
        if (!$vehicle) {
            throw new RuntimeException('Veículo não encontrado');
        }

        $order = new ServiceOrder();
        $order
            ->setNumber($payload['number'] ?? $this->generateNumber())
            ->setClient($client)
            ->setVehicle($vehicle)
            ->setStatus($payload['status'] ?? 'open')
            ->setNotes($payload['notes'] ?? null)
            ->setItems($payload['items'] ?? null)
            ->setTotal(number_format((float)($payload['total'] ?? 0), 2, '.', ''));

        if (!empty($payload['openedAt'])) {
            $order->setOpenedAt(new DateTimeImmutable($payload['openedAt']));
        }

        if (!empty($payload['closedAt'])) {
            $order->setClosedAt(new DateTimeImmutable($payload['closedAt']));
        }

        $this->entityManager->persist($order);
        $this->entityManager->flush();

        return $order;
    }

    public function updateStatus(ServiceOrder $order, string $status): ServiceOrder
    {
        $order->setStatus($status);
        if ($status === 'done' && !$order->getClosedAt()) {
            $order->setClosedAt(new DateTimeImmutable());
        }

        $this->entityManager->flush();
        return $order;
    }

    private function generateNumber(): string
    {
        return 'OS-' . date('Ymd') . '-' . substr(uniqid(), -6);
    }
}
