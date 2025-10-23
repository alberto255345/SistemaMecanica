<?php

use App\Controllers\AccountPayableController;
use App\Controllers\AccountReceivableController;
use App\Controllers\CashFlowController;
use App\Repositories\AccountPayableRepository;
use App\Repositories\AccountReceivableRepository;
use App\Repositories\CashFlowRepository;
use App\Services\AccountPayableService;
use App\Services\AccountReceivableService;
use App\Services\CashFlowService;
use App\Services\FinanceIntegrationService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\App;

return function (App $app): void {
    $entityManagerFactory = require __DIR__ . '/../bootstrap/doctrine.php';
    $integrationService = new FinanceIntegrationService($_ENV['WORKSHOP_API'] ?? 'http://workshop-service:8080/api/');

    $app->get('/api/receivables', function (Request $request, Response $response) use ($entityManagerFactory, $integrationService) {
        $entityManager = $entityManagerFactory();
        try {
            $controller = new AccountReceivableController(
                new AccountReceivableService(new AccountReceivableRepository($entityManager)),
                $integrationService
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/receivables', function (Request $request, Response $response) use ($entityManagerFactory, $integrationService) {
        $entityManager = $entityManagerFactory();
        try {
            $controller = new AccountReceivableController(
                new AccountReceivableService(new AccountReceivableRepository($entityManager)),
                $integrationService
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/payables', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();
        try {
            $controller = new AccountPayableController(
                new AccountPayableService(new AccountPayableRepository($entityManager))
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/payables', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();
        try {
            $controller = new AccountPayableController(
                new AccountPayableService(new AccountPayableRepository($entityManager))
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/cash-flow', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();
        try {
            $controller = new CashFlowController(
                new CashFlowService(new CashFlowRepository($entityManager))
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/cash-flow', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();
        try {
            $controller = new CashFlowController(
                new CashFlowService(new CashFlowRepository($entityManager))
            );

            return $controller->record($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });
};
