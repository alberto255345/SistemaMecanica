<?php

namespace App\Repositories;

use App\Entities\CashFlowEntry;
use DateTimeImmutable;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;

class CashFlowRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(CashFlowEntry::class);
    }

    /**
     * @return CashFlowEntry[]
     */
    public function listRecent(int $limit = 50): array
    {
        return $this->repository->findBy([], ['date' => 'DESC'], $limit);
    }

    public function record(array $payload): CashFlowEntry
    {
        $entry = (new CashFlowEntry())
            ->setAccountName($payload['accountName'])
            ->setType($payload['type'])
            ->setAmount((float)$payload['amount'])
            ->setDescription($payload['description'] ?? null)
            ->setReference($payload['referenceType'] ?? null, $payload['referenceId'] ?? null);

        if (!empty($payload['date'])) {
            $entry->setDate(new DateTimeImmutable($payload['date']));
        }

        $this->entityManager->persist($entry);
        $this->entityManager->flush();

        return $entry;
    }
}
