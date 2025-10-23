<?php

namespace App\Controllers;

use App\Services\ProductService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class ProductController
{
    public function __construct(private ProductService $service)
    {
    }

    public function list(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode($this->service->list()));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function create(Request $request, Response $response): Response
    {
        $data = $request->getParsedBody() ?? [];
        $product = $this->service->create($data);

        $response->getBody()->write(json_encode($product));
        return $response
            ->withStatus(201)
            ->withHeader('Content-Type', 'application/json');
    }
}
