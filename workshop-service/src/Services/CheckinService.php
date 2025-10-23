<?php

namespace App\Services;

use App\Repositories\CheckinRepository;

class CheckinService
{
    public function __construct(private CheckinRepository $repository)
    {
    }

    public function list(): array
    {
        return array_map(
            static fn($checkin) => $checkin->toArray(),
            $this->repository->listRecent()
        );
    }

    public function create(array $payload): array
    {
        $checkin = $this->repository->create($payload);
        return $checkin->toArray();
    }
}
