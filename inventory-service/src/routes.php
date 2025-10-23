<?php

use App\Controllers\InventoryMovementController;
use App\Controllers\ProductController;
use App\Controllers\ReservationController;
use App\Repositories\InventoryMovementRepository;
use App\Repositories\ProductRepository;
use App\Repositories\ReservationRepository;
use App\Services\InventoryMovementService;
use App\Services\ProductService;
use App\Services\ReservationService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\App;

return function (App $app): void {
    $entityManagerFactory = require __DIR__ . '/../bootstrap/doctrine.php';

    $app->get('/api/products', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();
        try {
            $controller = new ProductController(
                new ProductService(new ProductRepository($entityManager))
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/products', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();
        try {
            $controller = new ProductController(
                new ProductService(new ProductRepository($entityManager))
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/products/{productId}/movements', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();
        try {
            $controller = new InventoryMovementController(
                new InventoryMovementService(new InventoryMovementRepository($entityManager))
            );

            return $controller->list($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/movements', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();
        try {
            $controller = new InventoryMovementController(
                new InventoryMovementService(new InventoryMovementRepository($entityManager))
            );

            return $controller->listRecent($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/products/{productId}/movements', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();
        try {
            $controller = new InventoryMovementController(
                new InventoryMovementService(new InventoryMovementRepository($entityManager))
            );

            return $controller->record($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/reservations', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();
        try {
            $controller = new ReservationController(
                new ReservationService(new ReservationRepository($entityManager))
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/reservations', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();
        try {
            $controller = new ReservationController(
                new ReservationService(new ReservationRepository($entityManager))
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });
};
