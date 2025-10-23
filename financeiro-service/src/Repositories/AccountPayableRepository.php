<?php

namespace App\Repositories;

use App\Entities\AccountPayable;
use DateTimeImmutable;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;

class AccountPayableRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(AccountPayable::class);
    }

    /**
     * @return AccountPayable[]
     */
    public function listAll(): array
    {
        return $this->repository->findBy([], ['dueDate' => 'ASC']);
    }

    public function create(array $payload): AccountPayable
    {
        $account = (new AccountPayable())
            ->setSupplierName($payload['supplierName'])
            ->setDocumentNumber($payload['documentNumber'] ?? null)
            ->setDueDate(new DateTimeImmutable($payload['dueDate']))
            ->setAmount((float)$payload['amount'])
            ->setStatus($payload['status'] ?? 'open');

        $this->entityManager->persist($account);
        $this->entityManager->flush();

        return $account;
    }
}
