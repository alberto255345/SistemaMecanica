<?php

namespace App\Controllers;

use App\Services\InventoryMovementService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use RuntimeException;

class InventoryMovementController
{
    public function __construct(private InventoryMovementService $service)
    {
    }

    public function list(Request $request, Response $response, array $args): Response
    {
        $productId = (int)$args['productId'];
        $movements = $this->service->listByProduct($productId);

        $response->getBody()->write(json_encode($movements));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function listRecent(Request $request, Response $response): Response
    {
        $queryParams = $request->getQueryParams();
        $limit = isset($queryParams['limit']) ? (int)$queryParams['limit'] : 25;
        $movements = $this->service->listRecent($limit);

        $response->getBody()->write(json_encode($movements));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function record(Request $request, Response $response, array $args): Response
    {
        $productId = (int)$args['productId'];
        $data = $request->getParsedBody() ?? [];
        $data['productId'] = $productId;

        try {
            $movement = $this->service->record($data);
        } catch (RuntimeException $exception) {
            $response->getBody()->write(json_encode(['error' => $exception->getMessage()]));
            return $response
                ->withStatus(400)
                ->withHeader('Content-Type', 'application/json');
        }

        $response->getBody()->write(json_encode($movement));
        return $response
            ->withStatus(201)
            ->withHeader('Content-Type', 'application/json');
    }
}
