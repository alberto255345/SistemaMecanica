<?php

namespace App\Services;

use App\Entities\Model;
use App\Entities\Brand;
use App\Repositories\ModelRepository;
use App\Repositories\BrandRepository;

class ModelService
{
    public function __construct(
        private ModelRepository $modelRepository,
        private BrandRepository $brandRepository
    ) {
    }

    public function list(): array
    {
        $models = $this->modelRepository->findAll();
        return array_map(fn(Model $model) => $model->toArray(), $models);
    }

    public function findByBrand(int $brandId): array
    {
        $brand = $this->brandRepository->findById($brandId);
        if (!$brand) {
            throw new \InvalidArgumentException('Marca não encontrada');
        }

        $models = $this->modelRepository->findByBrand($brand);
        return array_map(fn(Model $model) => $model->toArray(), $models);
    }

    public function search(string $query, ?int $brandId = null): array
    {
        $brand = $brandId ? $this->brandRepository->findById($brandId) : null;
        $models = $this->modelRepository->search($query, $brand);
        return array_map(fn(Model $model) => $model->toArray(), $models);
    }

    public function create(array $data): array
    {
        $brand = $this->brandRepository->findById($data['brandId']);
        if (!$brand) {
            throw new \InvalidArgumentException('Marca não encontrada');
        }

        $existingModel = $this->modelRepository->findByNameAndBrand($data['name'], $brand);
        if ($existingModel) {
            if (!$existingModel->isActive()) {
                $existingModel->setActive(true);
                $this->modelRepository->save($existingModel);
                return $existingModel->toArray();
            }
            throw new \InvalidArgumentException('Modelo já existe para esta marca');
        }

        $model = new Model();
        $model->setName($data['name']);
        $model->setBrand($brand);
        $model->setActive($data['active'] ?? true);

        $this->modelRepository->save($model);
        return $model->toArray();
    }

    public function update(int $id, array $data): array
    {
        $model = $this->modelRepository->findById($id);
        if (!$model) {
            throw new \InvalidArgumentException('Modelo não encontrado');
        }

        if (isset($data['name'])) {
            $existingModel = $this->modelRepository->findByNameAndBrand($data['name'], $model->getBrand());
            if ($existingModel && $existingModel->getId() !== $id) {
                throw new \InvalidArgumentException('Nome do modelo já existe para esta marca');
            }
            $model->setName($data['name']);
        }

        if (isset($data['brandId'])) {
            $brand = $this->brandRepository->findById($data['brandId']);
            if (!$brand) {
                throw new \InvalidArgumentException('Marca não encontrada');
            }
            $model->setBrand($brand);
        }

        if (isset($data['active'])) {
            $model->setActive($data['active']);
        }

        $this->modelRepository->save($model);
        return $model->toArray();
    }

    public function delete(int $id): void
    {
        $model = $this->modelRepository->findById($id);
        if (!$model) {
            throw new \InvalidArgumentException('Modelo não encontrado');
        }

        $this->modelRepository->delete($model);
    }
}
