<?php

namespace App\Services;

use App\Entities\Brand;
use App\Repositories\BrandRepository;

class BrandService
{
    public function __construct(
        private BrandRepository $brandRepository
    ) {
    }

    public function list(): array
    {
        $brands = $this->brandRepository->findAll();
        return array_map(fn(Brand $brand) => $brand->toArray(), $brands);
    }

    public function search(string $query): array
    {
        $brands = $this->brandRepository->search($query);
        return array_map(fn(Brand $brand) => $brand->toArray(), $brands);
    }

    public function create(array $data): array
    {
        $existingBrand = $this->brandRepository->findByName($data['name']);
        if ($existingBrand) {
            if (!$existingBrand->isActive()) {
                $existingBrand->setActive(true);
                $this->brandRepository->save($existingBrand);
                return $existingBrand->toArray();
            }
            throw new \InvalidArgumentException('Marca já existe');
        }

        $brand = new Brand();
        $brand->setName($data['name']);
        $brand->setActive($data['active'] ?? true);

        $this->brandRepository->save($brand);
        return $brand->toArray();
    }

    public function update(int $id, array $data): array
    {
        $brand = $this->brandRepository->findById($id);
        if (!$brand) {
            throw new \InvalidArgumentException('Marca não encontrada');
        }

        if (isset($data['name'])) {
            $existingBrand = $this->brandRepository->findByName($data['name']);
            if ($existingBrand && $existingBrand->getId() !== $id) {
                throw new \InvalidArgumentException('Nome da marca já existe');
            }
            $brand->setName($data['name']);
        }

        if (isset($data['active'])) {
            $brand->setActive($data['active']);
        }

        $this->brandRepository->save($brand);
        return $brand->toArray();
    }

    public function delete(int $id): void
    {
        $brand = $this->brandRepository->findById($id);
        if (!$brand) {
            throw new \InvalidArgumentException('Marca não encontrada');
        }

        $this->brandRepository->delete($brand);
    }
}
