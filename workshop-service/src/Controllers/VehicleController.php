<?php

namespace App\Controllers;

use App\Services\VehicleService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use RuntimeException;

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

    public function update(Request $request, Response $response, array $args): Response
    {
        $id = (int)$args['id'];
        $data = $request->getParsedBody() ?? [];

        try {
            $vehicle = $this->service->update($id, $data);
        } catch (RuntimeException $exception) {
            $response->getBody()->write(json_encode(['error' => $exception->getMessage()]));
            return $response
                ->withStatus(404)
                ->withHeader('Content-Type', 'application/json');
        }

        $response->getBody()->write(json_encode($vehicle));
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
