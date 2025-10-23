<?php

namespace App\Services;

use App\Repositories\VehicleRepository;

class VehicleService
{
    public function __construct(private VehicleRepository $repository)
    {
    }

    public function list(?int $clientId = null): array
    {
        $vehicles = $clientId
            ? $this->repository->listByClient($clientId)
            : $this->repository->listAll();

        return array_map(
            static fn($vehicle) => $vehicle->toArray(),
            $vehicles
        );
    }

    public function create(array $payload): array
    {
        $vehicle = $this->repository->create($payload);
        return $vehicle->toArray();
    }
}
