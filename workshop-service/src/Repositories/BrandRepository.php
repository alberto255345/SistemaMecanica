<?php

namespace App\Repositories;

use App\Entities\Brand;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityRepository;

class BrandRepository
{
    private EntityRepository $repository;

    public function __construct(EntityManager $entityManager)
    {
        $this->repository = $entityManager->getRepository(Brand::class);
    }

    public function findAll(): array
    {
        return $this->repository->findBy(['active' => true], ['name' => 'ASC']);
    }

    public function findById(int $id): ?Brand
    {
        return $this->repository->find($id);
    }

    public function findByName(string $name): ?Brand
    {
        return $this->repository->findOneBy(['name' => $name]);
    }

    public function search(string $query): array
    {
        $qb = $this->repository->createQueryBuilder('b');
        return $qb
            ->where('b.active = :active')
            ->andWhere('b.name LIKE :query')
            ->setParameter('active', true)
            ->setParameter('query', '%' . $query . '%')
            ->orderBy('b.name', 'ASC')
            ->getQuery()
            ->getResult();
    }

    public function save(Brand $brand): void
    {
        $this->repository->getEntityManager()->persist($brand);
        $this->repository->getEntityManager()->flush();
    }

    public function delete(Brand $brand): void
    {
        $brand->setActive(false);
        $this->repository->getEntityManager()->flush();
    }
}
