<?php

namespace App\Repositories;

use App\Entities\Client;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;

class ClientRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(Client::class);
    }

    /**
     * @return Client[]
     */
    public function listAll(): array
    {
        return $this->repository->findBy([], ['id' => 'DESC']);
    }

    public function find(int $id): ?Client
    {
        return $this->repository->find($id);
    }

    public function create(array $payload): Client
    {
        $client = (new Client())
            ->setName($payload['name'])
            ->setDocument($payload['document'] ?? null)
            ->setPhone($payload['phone'] ?? null)
            ->setEmail($payload['email'] ?? null);

        $this->entityManager->persist($client);
        $this->entityManager->flush();

        return $client;
    }
}
