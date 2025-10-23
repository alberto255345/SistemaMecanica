<?php

namespace App\Services;

use App\Repositories\ReservationRepository;

class ReservationService
{
    public function __construct(private ReservationRepository $repository)
    {
    }

    public function list(?string $status = null, int $limit = 25): array
    {
        return array_map(
            static fn($reservation) => $reservation->toArray(),
            $this->repository->listRecent($status, $limit)
        );
    }

    public function create(array $payload): array
    {
        $reservation = $this->repository->create($payload);
        return $reservation->toArray();
    }
}
