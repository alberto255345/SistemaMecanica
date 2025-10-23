<?php

namespace App\Controllers;

use App\Services\VehicleService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class VehicleController
{
    public function __construct(private VehicleService $service)
    {
    }

    public function list(Request $request, Response $response): Response
    {
        $query = $request->getQueryParams();
        $clientId = isset($query['clientId']) ? (int)$query['clientId'] : null;
        $vehicles = $this->service->list($clientId);

        $response->getBody()->write(json_encode($vehicles));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function create(Request $request, Response $response): Response
    {
        $data = $request->getParsedBody() ?? [];
        $vehicle = $this->service->create($data);

        $response->getBody()->write(json_encode($vehicle));
        return $response
            ->withStatus(201)
            ->withHeader('Content-Type', 'application/json');
    }
}
