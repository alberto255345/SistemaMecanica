<?php

namespace App\Repositories;

use App\Entities\AccountReceivable;
use DateTimeImmutable;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;

class AccountReceivableRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(AccountReceivable::class);
    }

    /**
     * @return AccountReceivable[]
     */
    public function listAll(): array
    {
        return $this->repository->findBy([], ['dueDate' => 'ASC']);
    }

    public function create(array $payload): AccountReceivable
    {
        $account = (new AccountReceivable())
            ->setClientName($payload['clientName'])
            ->setServiceOrderNumber($payload['serviceOrderNumber'] ?? null)
            ->setDueDate(new DateTimeImmutable($payload['dueDate']))
            ->setAmount((float)$payload['amount'])
            ->setStatus($payload['status'] ?? 'open');

        $this->entityManager->persist($account);
        $this->entityManager->flush();

        return $account;
    }
}
