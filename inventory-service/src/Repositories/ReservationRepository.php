<?php

namespace App\Repositories;

use App\Entities\Product;
use App\Entities\Reservation;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;
use RuntimeException;

class ReservationRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(Reservation::class);
    }

    /**
     * @return Reservation[]
     */
    public function listActive(): array
    {
        return $this->repository->findBy(['status' => 'active'], ['createdAt' => 'DESC']);
    }

    /**
     * @return Reservation[]
     */
    public function listRecent(?string $status = null, int $limit = 25): array
    {
        $criteria = [];
        if ($status && $status !== 'all') {
            $criteria['status'] = $status;
        }

        return $this->repository->findBy($criteria, ['createdAt' => 'DESC'], $limit);
    }

    public function create(array $payload): Reservation
    {
        $product = $this->entityManager->find(Product::class, (int)$payload['productId']);
        if (!$product) {
            throw new RuntimeException('Produto não encontrado');
        }

        $reservation = (new Reservation())
            ->setProduct($product)
            ->setQuantity((float)$payload['quantity'])
            ->setStatus($payload['status'] ?? 'active')
            ->setReference($payload['reference'] ?? null)
            ->setReferenceType($payload['referenceType'] ?? null);

        $this->entityManager->persist($reservation);
        $this->entityManager->flush();

        return $reservation;
    }
}
