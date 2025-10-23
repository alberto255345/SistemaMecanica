<?php

namespace App\Repositories;

use App\Entities\Client;
use App\Entities\Vehicle;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;
use RuntimeException;

class VehicleRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(Vehicle::class);
    }

    /**
     * @return Vehicle[]
     */
    public function listByClient(int $clientId): array
    {
        return $this->repository->findBy(['client' => $clientId], ['id' => 'DESC']);
    }

    /**
     * @return Vehicle[]
     */
    public function listAll(): array
    {
        return $this->repository->findBy([], ['id' => 'DESC']);
    }

    public function find(int $id): ?Vehicle
    {
        return $this->repository->find($id);
    }

    public function create(array $payload): Vehicle
    {
        $client = $this->entityManager->find(Client::class, (int)$payload['clientId']);
        if (!$client) {
            throw new RuntimeException('Cliente não encontrado');
        }

        $vehicle = (new Vehicle())
            ->setClient($client)
            ->setPlate($payload['plate'])
            ->setBrand($payload['brand'])
            ->setModel($payload['model'])
            ->setYear((int)$payload['year'])
            ->setEngine($payload['engine'] ?? null);

        $this->entityManager->persist($vehicle);
        $this->entityManager->flush();

        return $vehicle;
    }

    public function save(Vehicle $vehicle): void
    {
        $this->entityManager->persist($vehicle);
        $this->entityManager->flush();
    }

    public function getEntityManager(): EntityManagerInterface
    {
        return $this->entityManager;
    }
}
