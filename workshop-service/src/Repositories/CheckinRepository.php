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

    public function find(int $id): ?Checkin
    {
        return $this->repository->find($id);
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

    public function update(Checkin $checkin, array $payload): Checkin
    {
        if (!empty($payload['arrivedAt'])) {
            $checkin->setArrivedAt(new DateTimeImmutable($payload['arrivedAt']));
        }

        if (array_key_exists('checklist', $payload)) {
            $checkin->setChecklist($payload['checklist'] ?? null);
        }

        if (array_key_exists('notes', $payload)) {
            $checkin->setNotes($payload['notes'] ?? null);
        }

        if (array_key_exists('damages', $payload)) {
            $checkin->setDamages($payload['damages'] ?? null);
        }

        if (array_key_exists('serviceOrderId', $payload)) {
            $serviceOrderId = $payload['serviceOrderId'];
            if ($serviceOrderId) {
                $serviceOrder = $this->entityManager->find(ServiceOrder::class, (int)$serviceOrderId);
                $checkin->setServiceOrder($serviceOrder ?: null);
            } else {
                $checkin->setServiceOrder(null);
            }
        }

        $this->entityManager->flush();

        return $checkin;
    }

    public function appendPhoto(Checkin $checkin, array $photo): Checkin
    {
        $photos = $checkin->getPhotos() ?? [];
        $photos[] = $photo;
        $checkin->setPhotos($photos);

        $this->entityManager->flush();

        return $checkin;
    }
}
