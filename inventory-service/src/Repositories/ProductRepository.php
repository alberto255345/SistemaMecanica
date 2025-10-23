<?php

namespace App\Repositories;

use App\Entities\Product;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;

class ProductRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(Product::class);
    }

    /**
     * @return Product[]
     */
    public function listAll(): array
    {
        return $this->repository->findBy([], ['name' => 'ASC']);
    }

    public function find(int $id): ?Product
    {
        return $this->repository->find($id);
    }

    public function findBySku(string $sku): ?Product
    {
        return $this->repository->findOneBy(['sku' => $sku]);
    }

    public function create(array $payload): Product
    {
        $product = (new Product())
            ->setSku($payload['sku'])
            ->setName($payload['name'])
            ->setUnit($payload['unit'])
            ->setPrice((float)$payload['price'])
            ->setStock((float)($payload['stock'] ?? 0))
            ->setMinStock(isset($payload['minStock']) ? (float)$payload['minStock'] : null);

        $this->entityManager->persist($product);
        $this->entityManager->flush();

        return $product;
    }
}
