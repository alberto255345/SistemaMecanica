<?php

namespace App\Services;

use GuzzleHttp\Client;
use GuzzleHttp\Exception\GuzzleException;

class FinanceIntegrationService
{
    private Client $http;

    public function __construct(string $workshopApiBase)
    {
        $this->http = new Client([
            'base_uri' => rtrim($workshopApiBase, '/') . '/',
            'timeout' => 5,
        ]);
    }

    public function fetchServiceOrder(int $id): ?array
    {
        try {
            $response = $this->http->get("service-orders/{$id}");
            $data = json_decode($response->getBody()->getContents(), true);
            return is_array($data) ? $data : null;
        } catch (GuzzleException) {
            return null;
        }
    }

    public function prepareReceivableData(int $serviceOrderId, string $dueDate): ?array
    {
        $order = $this->fetchServiceOrder($serviceOrderId);
        if (!$order) {
            return null;
        }

        return [
            'clientName' => $order['client']['name'] ?? 'Cliente OS #' . $serviceOrderId,
            'serviceOrderNumber' => $order['number'] ?? null,
            'dueDate' => $dueDate,
            'amount' => $order['total'] ?? 0,
            'status' => 'open',
        ];
    }
}
