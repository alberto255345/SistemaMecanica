<?php

namespace App\Repositories;

use App\Entities\Model;
use App\Entities\Brand;
use Doctrine\ORM\EntityManager;
use Doctrine\ORM\EntityRepository;

class ModelRepository
{
    private EntityRepository $repository;

    public function __construct(EntityManager $entityManager)
    {
        $this->repository = $entityManager->getRepository(Model::class);
    }

    public function findAll(): array
    {
        return $this->repository->findBy(['active' => true], ['name' => 'ASC']);
    }

    public function findById(int $id): ?Model
    {
        return $this->repository->find($id);
    }

    public function findByBrand(Brand $brand): array
    {
        return $this->repository->findBy([
            'brand' => $brand,
            'active' => true
        ], ['name' => 'ASC']);
    }

    public function findByNameAndBrand(string $name, Brand $brand): ?Model
    {
        return $this->repository->findOneBy([
            'name' => $name,
            'brand' => $brand
        ]);
    }

    public function search(string $query, ?Brand $brand = null): array
    {
        $qb = $this->repository->createQueryBuilder('m');
        $qb->where('m.active = :active')
           ->andWhere('m.name LIKE :query')
           ->setParameter('active', true)
           ->setParameter('query', '%' . $query . '%');

        if ($brand) {
            $qb->andWhere('m.brand = :brand')
               ->setParameter('brand', $brand);
        }

        return $qb->orderBy('m.name', 'ASC')
                  ->getQuery()
                  ->getResult();
    }

    public function save(Model $model): void
    {
        $this->repository->getEntityManager()->persist($model);
        $this->repository->getEntityManager()->flush();
    }

    public function delete(Model $model): void
    {
        $model->setActive(false);
        $this->repository->getEntityManager()->flush();
    }
}
