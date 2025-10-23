<?php

namespace App\Services;

use App\Repositories\VehicleRepository;
use App\Repositories\BrandRepository;
use App\Repositories\ModelRepository;
use App\Entities\Vehicle;
use App\Entities\Brand;
use App\Entities\Model;
use App\Entities\Client;

class VehicleService
{
    public function __construct(
        private VehicleRepository $repository,
        private BrandRepository $brandRepository,
        private ModelRepository $modelRepository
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
        return $vehicle->toArray();
    }
}
