<?php

namespace App\Repositories;

use App\Entities\Client;
use App\Entities\ClientHistory;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;

class ClientHistoryRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(ClientHistory::class);
    }

    public function record(Client $client, array $payload, string $action = 'update'): ClientHistory
    {
        $history = new ClientHistory($client, $action, $payload);
        $this->entityManager->persist($history);
        $this->entityManager->flush();

        return $history;
    }

    /**
     * @return ClientHistory[]
     */
    public function listForClient(Client $client): array
    {
        return $this->repository->findBy(['client' => $client], ['createdAt' => 'DESC']);
    }
}

