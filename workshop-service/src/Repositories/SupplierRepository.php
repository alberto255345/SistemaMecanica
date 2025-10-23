<?php

namespace App\Repositories;

use App\Entities\Supplier;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;
use RuntimeException;

class SupplierRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(Supplier::class);
    }

    /**
     * @return Supplier[]
     */
    public function listAll(): array
    {
        return $this->repository->findBy([], ['name' => 'ASC']);
    }

    public function find(int $id): ?Supplier
    {
        return $this->repository->find($id);
    }

    public function create(array $payload): Supplier
    {
        if (empty($payload['name']) || empty($payload['doc'])) {
            throw new RuntimeException('Nome e documento são obrigatórios');
        }

        $supplier = (new Supplier())
            ->setName($payload['name'])
            ->setDoc($payload['doc'])
            ->setEmail($payload['email'] ?? null)
            ->setPhone($payload['phone'] ?? null)
            ->setAddress($payload['address'] ?? null);

        $this->entityManager->persist($supplier);
        $this->entityManager->flush();

        return $supplier;
    }

    public function save(Supplier $supplier): void
    {
        $this->entityManager->persist($supplier);
        $this->entityManager->flush();
    }
}
