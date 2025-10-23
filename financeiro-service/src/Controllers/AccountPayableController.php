<?php

namespace App\Controllers;

use App\Services\AccountPayableService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class AccountPayableController
{
    public function __construct(private AccountPayableService $service)
    {
    }

    public function list(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode($this->service->list()));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function create(Request $request, Response $response): Response
    {
        $payload = $request->getParsedBody() ?? [];
        $account = $this->service->create($payload);

        $response->getBody()->write(json_encode($account));
        return $response
            ->withStatus(201)
            ->withHeader('Content-Type', 'application/json');
    }
}
