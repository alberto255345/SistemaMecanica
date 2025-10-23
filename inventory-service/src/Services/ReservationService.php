<?php

namespace App\Services;

use App\Repositories\ReservationRepository;

class ReservationService
{
    public function __construct(private ReservationRepository $repository)
    {
    }

    public function listActive(): array
    {
        return array_map(
            static fn($reservation) => $reservation->toArray(),
            $this->repository->listActive()
        );
    }

    public function create(array $payload): array
    {
        $reservation = $this->repository->create($payload);
        return $reservation->toArray();
    }
}
