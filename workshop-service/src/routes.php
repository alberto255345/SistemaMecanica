<?php

use App\Controllers\CheckinController;
use App\Controllers\ClientController;
use App\Controllers\QuoteController;
use App\Controllers\ServiceOrderController;
use App\Controllers\SupplierController;
use App\Controllers\VehicleController;
use App\Repositories\CheckinRepository;
use App\Repositories\ClientRepository;
use App\Repositories\QuoteRepository;
use App\Repositories\ServiceOrderRepository;
use App\Repositories\SupplierRepository;
use App\Repositories\VehicleRepository;
use App\Services\CheckinService;
use App\Services\ClientService;
use App\Services\QuoteService;
use App\Services\ServiceOrderService;
use App\Services\SupplierService;
use App\Services\VehicleService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\App;

return function (App $app): void {
    $entityManagerFactory = require __DIR__ . '/../bootstrap/doctrine.php';

    $app->get('/api/clients', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new ClientController(
                new ClientService(new ClientRepository($entityManager))
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/clients', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new ClientController(
                new ClientService(new ClientRepository($entityManager))
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/vehicles', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new VehicleController(
                new VehicleService(new VehicleRepository($entityManager))
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/vehicles', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new VehicleController(
                new VehicleService(new VehicleRepository($entityManager))
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/suppliers', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new SupplierController(
                new SupplierService(new SupplierRepository($entityManager))
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/suppliers', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new SupplierController(
                new SupplierService(new SupplierRepository($entityManager))
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/service-orders', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new ServiceOrderController(
                new ServiceOrderService(new ServiceOrderRepository($entityManager))
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/service-orders', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new ServiceOrderController(
                new ServiceOrderService(new ServiceOrderRepository($entityManager))
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/service-orders/{id}', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new ServiceOrderController(
                new ServiceOrderService(new ServiceOrderRepository($entityManager))
            );

            return $controller->show($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->patch('/api/service-orders/{id}/status', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new ServiceOrderController(
                new ServiceOrderService(new ServiceOrderRepository($entityManager))
            );

            return $controller->updateStatus($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/quotes', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new QuoteController(
                new QuoteService(
                    new QuoteRepository($entityManager),
                    new ServiceOrderRepository($entityManager)
                )
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/quotes', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new QuoteController(
                new QuoteService(
                    new QuoteRepository($entityManager),
                    new ServiceOrderRepository($entityManager)
                )
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/quotes/{id}', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new QuoteController(
                new QuoteService(
                    new QuoteRepository($entityManager),
                    new ServiceOrderRepository($entityManager)
                )
            );

            return $controller->show($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->patch('/api/quotes/{id}/status', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new QuoteController(
                new QuoteService(
                    new QuoteRepository($entityManager),
                    new ServiceOrderRepository($entityManager)
                )
            );

            return $controller->updateStatus($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/quotes/{id}/convert', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new QuoteController(
                new QuoteService(
                    new QuoteRepository($entityManager),
                    new ServiceOrderRepository($entityManager)
                )
            );

            return $controller->convert($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/checkins', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new CheckinController(
                new CheckinService(new CheckinRepository($entityManager))
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/checkins', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new CheckinController(
                new CheckinService(new CheckinRepository($entityManager))
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });
};
