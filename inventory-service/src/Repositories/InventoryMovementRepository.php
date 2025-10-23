<?php

namespace App\Repositories;

use App\Entities\InventoryMovement;
use App\Entities\Product;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;
use RuntimeException;

class InventoryMovementRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(InventoryMovement::class);
    }

    /**
     * @return InventoryMovement[]
     */
    public function listByProduct(int $productId): array
    {
        return $this->repository->findBy(
            ['product' => $productId],
            ['movedAt' => 'DESC']
        );
    }

    /**
     * @return InventoryMovement[]
     */
    public function listRecent(int $limit = 25): array
    {
        return $this->repository->findBy([], ['movedAt' => 'DESC'], $limit);
    }

    public function record(array $payload): InventoryMovement
    {
        $product = $this->entityManager->find(Product::class, (int)$payload['productId']);
        if (!$product) {
            throw new RuntimeException('Produto não encontrado');
        }

        $movement = (new InventoryMovement())
            ->setProduct($product)
            ->setType($payload['type'])
            ->setReason($payload['reason'])
            ->setQuantity((float)$payload['quantity'])
            ->setUnitPrice(isset($payload['unitPrice']) ? (float)$payload['unitPrice'] : null)
            ->setReference($payload['reference'] ?? null);

        $this->entityManager->persist($movement);

        $delta = match ($payload['type']) {
            'in' => (float)$payload['quantity'],
            'out' => -(float)$payload['quantity'],
            'adjust' => (float)$payload['quantity'],
            default => 0,
        };

        $product->adjustStock($delta);

        $this->entityManager->flush();

        return $movement;
    }
}
