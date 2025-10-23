<?php

namespace App\Services;

use App\Repositories\VehicleRepository;
use App\Repositories\BrandRepository;
use App\Repositories\ModelRepository;
use App\Repositories\VehicleHistoryRepository;
use App\Entities\Vehicle;
use App\Entities\Brand;
use App\Entities\Model;
use App\Entities\Client;
use App\Entities\VehicleHistory;

class VehicleService
{
    public function __construct(
        private VehicleRepository $repository,
        private BrandRepository $brandRepository,
        private ModelRepository $modelRepository,
        private VehicleHistoryRepository $historyRepository
    ) {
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
        // Validate brand and model
        $brand = $this->brandRepository->findById($payload['brandId']);
        if (!$brand) {
            throw new \InvalidArgumentException('Marca não encontrada');
        }

        $model = $this->modelRepository->findById($payload['modelId']);
        if (!$model) {
            throw new \InvalidArgumentException('Modelo não encontrado');
        }

        // Create vehicle entity
        $vehicle = new Vehicle();
        $vehicle->setPlate($payload['plate']);
        $vehicle->setBrand($brand);
        $vehicle->setModel($model);
        $vehicle->setYear($payload['year']);
        
        if (isset($payload['engine'])) {
            $vehicle->setEngine($payload['engine']);
        }

        // Set client (assuming clientId is provided)
        if (isset($payload['clientId'])) {
            $client = $this->repository->getEntityManager()->getRepository(Client::class)->find($payload['clientId']);
            if (!$client) {
                throw new \InvalidArgumentException('Cliente não encontrado');
            }
            $vehicle->setClient($client);
        }

        $this->repository->save($vehicle);
        
        // Log creation
        $this->logHistory($vehicle, 'create', [
            'after' => $vehicle->toArray()
        ]);
        
        return $vehicle->toArray();
    }

    public function update(int $id, array $payload): array
    {
        $vehicle = $this->repository->find($id);
        if (!$vehicle) {
            throw new \RuntimeException('Veículo não encontrado');
        }

        $before = $vehicle->toArray();

        // Update fields
        if (isset($payload['plate'])) {
            $vehicle->setPlate($payload['plate']);
        }

        if (isset($payload['brandId'])) {
            $brand = $this->brandRepository->findById($payload['brandId']);
            if (!$brand) {
                throw new \InvalidArgumentException('Marca não encontrada');
            }
            $vehicle->setBrand($brand);
        }

        if (isset($payload['modelId'])) {
            $model = $this->modelRepository->findById($payload['modelId']);
            if (!$model) {
                throw new \InvalidArgumentException('Modelo não encontrado');
            }
            $vehicle->setModel($model);
        }

        if (isset($payload['year'])) {
            $vehicle->setYear($payload['year']);
        }

        if (isset($payload['engine'])) {
            $vehicle->setEngine($payload['engine']);
        }

        $this->repository->save($vehicle);

        // Log update
        $this->logHistory($vehicle, 'update', [
            'before' => $before,
            'after' => $vehicle->toArray()
        ]);

        return $vehicle->toArray();
    }

    public function history(int $id): array
    {
        $vehicle = $this->repository->find($id);
        if (!$vehicle) {
            throw new \RuntimeException('Veículo não encontrado');
        }

        $history = $this->historyRepository->findByVehicleId($id);
        return array_map(
            static fn($entry) => $entry->toArray(),
            $history
        );
    }

    private function logHistory(Vehicle $vehicle, string $action, array $payload): void
    {
        $history = new VehicleHistory($vehicle, $action, $payload);
        $this->historyRepository->save($history);
    }
}
