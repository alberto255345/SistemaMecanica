<?php

namespace App\Repositories;

use App\Entities\Checkin;
use App\Entities\CheckinHistory;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;

class CheckinHistoryRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(CheckinHistory::class);
    }

    public function record(Checkin $checkin, array $payload, string $action = 'update'): CheckinHistory
    {
        $history = new CheckinHistory($checkin, $action, $payload);
        $this->entityManager->persist($history);
        $this->entityManager->flush();

        return $history;
    }

    /**
     * @return CheckinHistory[]
     */
    public function listForCheckin(Checkin $checkin): array
    {
        return $this->repository->findBy(['checkin' => $checkin], ['createdAt' => 'DESC']);
    }
}
