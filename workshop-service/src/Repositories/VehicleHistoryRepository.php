<?php

namespace App\Repositories;

use App\Entities\VehicleHistory;
use Doctrine\ORM\EntityManagerInterface;

class VehicleHistoryRepository
{
    public function __construct(private EntityManagerInterface $entityManager)
    {
    }

    public function save(VehicleHistory $history): VehicleHistory
    {
        $this->entityManager->persist($history);
        $this->entityManager->flush();
        return $history;
    }

    public function findByVehicleId(int $vehicleId): array
    {
        return $this->entityManager
            ->getRepository(VehicleHistory::class)
            ->findBy(['vehicle' => $vehicleId], ['createdAt' => 'DESC']);
    }
}
