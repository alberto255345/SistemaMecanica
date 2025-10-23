<?php

namespace App\Controllers;

use App\Services\CashFlowService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class CashFlowController
{
    public function __construct(private CashFlowService $service)
    {
    }

    public function list(Request $request, Response $response): Response
    {
        $query = $request->getQueryParams();
        $limit = isset($query['limit']) ? (int)$query['limit'] : 50;
        $response->getBody()->write(json_encode($this->service->list($limit)));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function record(Request $request, Response $response): Response
    {
        $payload = $request->getParsedBody() ?? [];
        $entry = $this->service->record($payload);

        $response->getBody()->write(json_encode($entry));
        return $response
            ->withStatus(201)
            ->withHeader('Content-Type', 'application/json');
    }
}
