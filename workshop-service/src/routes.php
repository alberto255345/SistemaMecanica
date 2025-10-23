<?php

use App\Controllers\BrandController;
use App\Controllers\CheckinController;
use App\Controllers\ClientController;
use App\Controllers\ModelController;
use App\Controllers\QuoteController;
use App\Controllers\ServiceOrderController;
use App\Controllers\SupplierController;
use App\Controllers\VehicleController;
use App\Repositories\BrandRepository;
use App\Repositories\CheckinHistoryRepository;
use App\Repositories\CheckinRepository;
use App\Repositories\ClientHistoryRepository;
use App\Repositories\ClientRepository;
use App\Repositories\ModelRepository;
use App\Repositories\QuoteRepository;
use App\Repositories\ServiceOrderRepository;
use App\Repositories\SupplierRepository;
use App\Repositories\SupplierHistoryRepository;
use App\Repositories\VehicleRepository;
use App\Repositories\VehicleHistoryRepository;
use App\Services\BrandService;
use App\Services\CheckinService;
use App\Services\ClientService;
use App\Services\ModelService;
use App\Services\QuoteService;
use App\Services\ServiceOrderService;
use App\Services\SupplierService;
use App\Services\VehicleService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Psr7\Stream;
use Slim\App;

return function (App $app): void {
    $entityManagerFactory = require __DIR__ . '/../bootstrap/doctrine.php';
    $storagePathEnv = $_ENV['CHECKIN_STORAGE_PATH'] ?? getenv('CHECKIN_STORAGE_PATH');
    if (!$storagePathEnv) {
        $storagePathEnv = __DIR__ . '/../storage/checkins';
    }
    $storagePath = rtrim($storagePathEnv, '/');

    $app->get('/api/clients', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new ClientController(
                new ClientService(
                    new ClientRepository($entityManager),
                    new ClientHistoryRepository($entityManager)
                )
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
                new ClientService(
                    new ClientRepository($entityManager),
                    new ClientHistoryRepository($entityManager)
                )
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->patch('/api/clients/{id}', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new ClientController(
                new ClientService(
                    new ClientRepository($entityManager),
                    new ClientHistoryRepository($entityManager)
                )
            );

            return $controller->update($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/clients/{id}/history', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new ClientController(
                new ClientService(
                    new ClientRepository($entityManager),
                    new ClientHistoryRepository($entityManager)
                )
            );

            return $controller->history($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/vehicles', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new VehicleController(
                new VehicleService(
                    new VehicleRepository($entityManager),
                    new BrandRepository($entityManager),
                    new ModelRepository($entityManager),
                    new VehicleHistoryRepository($entityManager)
                )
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
                new VehicleService(
                    new VehicleRepository($entityManager),
                    new BrandRepository($entityManager),
                    new ModelRepository($entityManager),
                    new VehicleHistoryRepository($entityManager)
                )
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->patch('/api/vehicles/{id}', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new VehicleController(
                new VehicleService(
                    new VehicleRepository($entityManager),
                    new BrandRepository($entityManager),
                    new ModelRepository($entityManager),
                    new VehicleHistoryRepository($entityManager)
                )
            );

            return $controller->update($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/vehicles/{id}/history', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new VehicleController(
                new VehicleService(
                    new VehicleRepository($entityManager),
                    new BrandRepository($entityManager),
                    new ModelRepository($entityManager),
                    new VehicleHistoryRepository($entityManager)
                )
            );

            return $controller->history($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/suppliers', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new SupplierController(
                new SupplierService(
                    new SupplierRepository($entityManager),
                    new SupplierHistoryRepository($entityManager)
                )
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
                new SupplierService(
                    new SupplierRepository($entityManager),
                    new SupplierHistoryRepository($entityManager)
                )
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->patch('/api/suppliers/{id}', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new SupplierController(
                new SupplierService(
                    new SupplierRepository($entityManager),
                    new SupplierHistoryRepository($entityManager)
                )
            );

            return $controller->update($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/suppliers/{id}/history', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new SupplierController(
                new SupplierService(
                    new SupplierRepository($entityManager),
                    new SupplierHistoryRepository($entityManager)
                )
            );

            return $controller->history($request, $response, $args);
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

    $app->get('/api/checkins', function (Request $request, Response $response) use ($entityManagerFactory, $storagePath) {
        $entityManager = $entityManagerFactory();

        try {
            $checkinRepository = new CheckinRepository($entityManager);
            $historyRepository = new CheckinHistoryRepository($entityManager);
            $controller = new CheckinController(
                new CheckinService($checkinRepository, $historyRepository, $storagePath)
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/checkins', function (Request $request, Response $response) use ($entityManagerFactory, $storagePath) {
        $entityManager = $entityManagerFactory();

        try {
            $checkinRepository = new CheckinRepository($entityManager);
            $historyRepository = new CheckinHistoryRepository($entityManager);
            $controller = new CheckinController(
                new CheckinService($checkinRepository, $historyRepository, $storagePath)
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->patch('/api/checkins/{id}', function (Request $request, Response $response, array $args) use ($entityManagerFactory, $storagePath) {
        $entityManager = $entityManagerFactory();

        try {
            $checkinRepository = new CheckinRepository($entityManager);
            $historyRepository = new CheckinHistoryRepository($entityManager);
            $controller = new CheckinController(
                new CheckinService($checkinRepository, $historyRepository, $storagePath)
            );

            return $controller->update($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/api/checkins/{id}/history', function (Request $request, Response $response, array $args) use ($entityManagerFactory, $storagePath) {
        $entityManager = $entityManagerFactory();

        try {
            $checkinRepository = new CheckinRepository($entityManager);
            $historyRepository = new CheckinHistoryRepository($entityManager);
            $controller = new CheckinController(
                new CheckinService($checkinRepository, $historyRepository, $storagePath)
            );

            return $controller->history($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/checkins/{id}/photos', function (Request $request, Response $response, array $args) use ($entityManagerFactory, $storagePath) {
        $entityManager = $entityManagerFactory();

        try {
            $checkinRepository = new CheckinRepository($entityManager);
            $historyRepository = new CheckinHistoryRepository($entityManager);
            $controller = new CheckinController(
                new CheckinService($checkinRepository, $historyRepository, $storagePath)
            );

            return $controller->uploadPhoto($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->get('/workshop/api/checkins/{id}/photos/{filename}', function (Request $request, Response $response, array $args) use ($storagePath) {
        $checkinId = (int)$args['id'];
        $filename = basename((string)$args['filename']);
        $path = sprintf('%s/%d/%s', $storagePath, $checkinId, $filename);

        if (!is_file($path)) {
            return $response->withStatus(404);
        }

        $resource = fopen($path, 'rb');
        if ($resource === false) {
            return $response->withStatus(500);
        }

        $stream = new Stream($resource);
        $mime = mime_content_type($path) ?: 'application/octet-stream';
        $response = $response->withBody($stream)
            ->withHeader('Content-Type', $mime)
            ->withHeader('Content-Length', (string)filesize($path));

        return $response;
    });

    // Brand routes
    $app->get('/api/brands', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new BrandController(
                new BrandService(new BrandRepository($entityManager))
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/brands', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new BrandController(
                new BrandService(new BrandRepository($entityManager))
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->put('/api/brands/{id}', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new BrandController(
                new BrandService(new BrandRepository($entityManager))
            );

            return $controller->update($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->delete('/api/brands/{id}', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new BrandController(
                new BrandService(new BrandRepository($entityManager))
            );

            return $controller->delete($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    // Model routes
    $app->get('/api/models', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new ModelController(
                new ModelService(
                    new ModelRepository($entityManager),
                    new BrandRepository($entityManager)
                )
            );

            return $controller->list($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->post('/api/models', function (Request $request, Response $response) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new ModelController(
                new ModelService(
                    new ModelRepository($entityManager),
                    new BrandRepository($entityManager)
                )
            );

            return $controller->create($request, $response);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->put('/api/models/{id}', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new ModelController(
                new ModelService(
                    new ModelRepository($entityManager),
                    new BrandRepository($entityManager)
                )
            );

            return $controller->update($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });

    $app->delete('/api/models/{id}', function (Request $request, Response $response, array $args) use ($entityManagerFactory) {
        $entityManager = $entityManagerFactory();

        try {
            $controller = new ModelController(
                new ModelService(
                    new ModelRepository($entityManager),
                    new BrandRepository($entityManager)
                )
            );

            return $controller->delete($request, $response, $args);
        } finally {
            $entityManager->clear();
            $entityManager->getConnection()->close();
        }
    });
};
