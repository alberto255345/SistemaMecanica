<?php

namespace App\Controllers;

use App\Services\SupplierService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use RuntimeException;

class SupplierController
{
    public function __construct(private SupplierService $service)
    {
    }

    public function list(Request $request, Response $response): Response
    {
        $payload = json_encode($this->service->list());
        $response->getBody()->write($payload);
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function create(Request $request, Response $response): Response
    {
        $data = $request->getParsedBody() ?? [];

        try {
            $supplier = $this->service->create($data);
        } catch (RuntimeException $exception) {
            $response->getBody()->write(json_encode(['error' => $exception->getMessage()]));
            return $response
                ->withStatus(400)
                ->withHeader('Content-Type', 'application/json');
        }

        $response->getBody()->write(json_encode($supplier));
        return $response
            ->withStatus(201)
            ->withHeader('Content-Type', 'application/json');
    }

    public function update(Request $request, Response $response, array $args): Response
    {
        $id = (int)$args['id'];
        $data = $request->getParsedBody() ?? [];

        try {
            $supplier = $this->service->update($id, $data);
        } catch (RuntimeException $exception) {
            $response->getBody()->write(json_encode(['error' => $exception->getMessage()]));
            return $response
                ->withStatus(404)
                ->withHeader('Content-Type', 'application/json');
        }

        $response->getBody()->write(json_encode($supplier));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function history(Request $request, Response $response, array $args): Response
    {
        $id = (int)$args['id'];

        try {
            $history = $this->service->history($id);
        } catch (RuntimeException $exception) {
            $response->getBody()->write(json_encode(['error' => $exception->getMessage()]));
            return $response
                ->withStatus(404)
                ->withHeader('Content-Type', 'application/json');
        }

        $response->getBody()->write(json_encode($history));
        return $response->withHeader('Content-Type', 'application/json');
    }
}
