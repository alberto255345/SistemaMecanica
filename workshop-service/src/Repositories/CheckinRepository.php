<?php

namespace App\Repositories;

use App\Entities\Checkin;
use App\Entities\Client;
use App\Entities\ServiceOrder;
use App\Entities\Vehicle;
use DateTimeImmutable;
use Doctrine\ORM\EntityManagerInterface;
use Doctrine\ORM\EntityRepository;
use RuntimeException;

class CheckinRepository
{
    private EntityRepository $repository;

    public function __construct(private EntityManagerInterface $entityManager)
    {
        $this->repository = $entityManager->getRepository(Checkin::class);
    }

    /**
     * @return Checkin[]
     */
    public function listRecent(): array
    {
        return $this->repository->findBy([], ['arrivedAt' => 'DESC'], 50);
    }

    public function create(array $payload): Checkin
    {
        $client = $this->entityManager->find(Client::class, (int)$payload['clientId']);
        if (!$client) {
            throw new RuntimeException('Cliente não encontrado');
        }

        $vehicle = $this->entityManager->find(Vehicle::class, (int)$payload['vehicleId']);
        if (!$vehicle) {
            throw new RuntimeException('Veículo não encontrado');
        }

        $checkin = (new Checkin())
            ->setClient($client)
            ->setVehicle($vehicle)
            ->setChecklist($payload['checklist'] ?? null)
            ->setNotes($payload['notes'] ?? null)
            ->setDamages($payload['damages'] ?? null)
            ->setPhotos($payload['photos'] ?? null);

        if (!empty($payload['arrivedAt'])) {
            $checkin->setArrivedAt(new DateTimeImmutable($payload['arrivedAt']));
        }

        if (!empty($payload['serviceOrderId'])) {
            $serviceOrder = $this->entityManager->find(ServiceOrder::class, (int)$payload['serviceOrderId']);
            if ($serviceOrder) {
                $checkin->setServiceOrder($serviceOrder);
            }
        }

        $this->entityManager->persist($checkin);
        $this->entityManager->flush();

        return $checkin;
    }
}
