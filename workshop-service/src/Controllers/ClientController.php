<?php

namespace App\Controllers;

use App\Services\ClientService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class ClientController
{
    public function __construct(private ClientService $service)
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
        $client = $this->service->create($data);

        $response->getBody()->write(json_encode($client));
        return $response
            ->withStatus(201)
            ->withHeader('Content-Type', 'application/json');
    }
}
