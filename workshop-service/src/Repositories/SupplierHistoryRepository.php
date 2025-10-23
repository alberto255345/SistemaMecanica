<?php

namespace App\Repositories;

use App\Entities\SupplierHistory;
use Doctrine\ORM\EntityManagerInterface;

class SupplierHistoryRepository
{
    public function __construct(private EntityManagerInterface $entityManager)
    {
    }

    public function save(SupplierHistory $history): SupplierHistory
    {
        $this->entityManager->persist($history);
        $this->entityManager->flush();
        return $history;
    }

    public function findBySupplierId(int $supplierId): array
    {
        return $this->entityManager
            ->getRepository(SupplierHistory::class)
            ->findBy(['supplier' => $supplierId], ['createdAt' => 'DESC']);
    }
}
