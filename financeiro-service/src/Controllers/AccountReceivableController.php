<?php

namespace App\Controllers;

use App\Services\AccountReceivableService;
use App\Services\FinanceIntegrationService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;

class AccountReceivableController
{
    public function __construct(
        private AccountReceivableService $service,
        private FinanceIntegrationService $integrationService
    ) {
    }

    public function list(Request $request, Response $response): Response
    {
        $response->getBody()->write(json_encode($this->service->list()));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function create(Request $request, Response $response): Response
    {
        $payload = $request->getParsedBody() ?? [];

        if (!isset($payload['clientName']) && isset($payload['serviceOrderId'], $payload['dueDate'])) {
            $fromIntegration = $this->integrationService->prepareReceivableData(
                (int)$payload['serviceOrderId'],
                $payload['dueDate']
            );

            if ($fromIntegration) {
                $payload = array_merge($fromIntegration, $payload);
            }
        }

        $receivable = $this->service->create($payload);

        $response->getBody()->write(json_encode($receivable));
        return $response
            ->withStatus(201)
            ->withHeader('Content-Type', 'application/json');
    }
}
