<?php

namespace App\Services;

use App\Repositories\ProductRepository;

class ProductService
{
    public function __construct(private ProductRepository $repository)
    {
    }

    public function list(): array
    {
        return array_map(
            static fn($product) => $product->toArray(),
            $this->repository->listAll()
        );
    }

    public function create(array $payload): array
    {
        $product = $this->repository->create($payload);
        return $product->toArray();
    }
}
