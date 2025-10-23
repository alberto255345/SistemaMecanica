<?php

namespace App\Controllers;

use App\Services\ReservationService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use RuntimeException;

class ReservationController
{
    public function __construct(private ReservationService $service)
    {
    }

    public function list(Request $request, Response $response): Response
    {
        $queryParams = $request->getQueryParams();
        $status = $queryParams['status'] ?? null;
        $limit = isset($queryParams['limit']) ? (int)$queryParams['limit'] : 25;

        $reservations = $this->service->list($status, $limit);

        $response->getBody()->write(json_encode($reservations));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function create(Request $request, Response $response): Response
    {
        $data = $request->getParsedBody() ?? [];

        try {
            $reservation = $this->service->create($data);
        } catch (RuntimeException $exception) {
            $response->getBody()->write(json_encode(['error' => $exception->getMessage()]));
            return $response
                ->withStatus(400)
                ->withHeader('Content-Type', 'application/json');
        }

        $response->getBody()->write(json_encode($reservation));
        return $response
            ->withStatus(201)
            ->withHeader('Content-Type', 'application/json');
    }
}
