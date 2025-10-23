<?php

namespace App\Controllers;

use App\Services\CheckinService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use RuntimeException;

class CheckinController
{
    public function __construct(private CheckinService $service)
    {
    }

    public function list(Request $request, Response $response): Response
    {
        $checkins = $this->service->list();
        $response->getBody()->write(json_encode($checkins));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function create(Request $request, Response $response): Response
    {
        $payload = $request->getParsedBody() ?? [];

        try {
            $checkin = $this->service->create($payload);
        } catch (RuntimeException $exception) {
            $response->getBody()->write(json_encode(['error' => $exception->getMessage()]));
            return $response
                ->withStatus(400)
                ->withHeader('Content-Type', 'application/json');
        }

        $response->getBody()->write(json_encode($checkin));
        return $response
            ->withStatus(201)
            ->withHeader('Content-Type', 'application/json');
    }
}
