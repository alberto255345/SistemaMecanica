<?php

namespace App\Controllers;

use App\Services\ModelService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Psr7\Response as SlimResponse;

class ModelController
{
    public function __construct(
        private ModelService $modelService
    ) {
    }

    public function list(Request $request, Response $response): Response
    {
        try {
            $queryParams = $request->getQueryParams();
            $query = $queryParams['q'] ?? '';
            $brandId = isset($queryParams['brandId']) ? (int)$queryParams['brandId'] : null;
            
            if ($query) {
                $models = $this->modelService->search($query, $brandId);
            } elseif ($brandId) {
                $models = $this->modelService->findByBrand($brandId);
            } else {
                $models = $this->modelService->list();
            }

            $response->getBody()->write(json_encode($models));
            return $response->withHeader('Content-Type', 'application/json');
        } catch (\Exception $e) {
            $response = new SlimResponse(500);
            $response->getBody()->write(json_encode(['error' => $e->getMessage()]));
            return $response->withHeader('Content-Type', 'application/json');
        }
    }

    public function create(Request $request, Response $response): Response
    {
        try {
            $data = json_decode($request->getBody()->getContents(), true);
            
            if (!isset($data['name']) || !isset($data['brandId'])) {
                $response = new SlimResponse(400);
                $response->getBody()->write(json_encode(['error' => 'Nome e marca são obrigatórios']));
                return $response->withHeader('Content-Type', 'application/json');
            }

            $model = $this->modelService->create($data);
            
            $response = new SlimResponse(201);
            $response->getBody()->write(json_encode($model));
            return $response->withHeader('Content-Type', 'application/json');
        } catch (\InvalidArgumentException $e) {
            $response = new SlimResponse(400);
            $response->getBody()->write(json_encode(['error' => $e->getMessage()]));
            return $response->withHeader('Content-Type', 'application/json');
        } catch (\Exception $e) {
            $response = new SlimResponse(500);
            $response->getBody()->write(json_encode(['error' => $e->getMessage()]));
            return $response->withHeader('Content-Type', 'application/json');
        }
    }

    public function update(Request $request, Response $response, array $args): Response
    {
        try {
            $id = (int)$args['id'];
            $data = json_decode($request->getBody()->getContents(), true);

            $model = $this->modelService->update($id, $data);
            
            $response->getBody()->write(json_encode($model));
            return $response->withHeader('Content-Type', 'application/json');
        } catch (\InvalidArgumentException $e) {
            $response = new SlimResponse(400);
            $response->getBody()->write(json_encode(['error' => $e->getMessage()]));
            return $response->withHeader('Content-Type', 'application/json');
        } catch (\Exception $e) {
            $response = new SlimResponse(500);
            $response->getBody()->write(json_encode(['error' => $e->getMessage()]));
            return $response->withHeader('Content-Type', 'application/json');
        }
    }

    public function delete(Request $request, Response $response, array $args): Response
    {
        try {
            $id = (int)$args['id'];
            $this->modelService->delete($id);
            
            $response = new SlimResponse(204);
            return $response;
        } catch (\InvalidArgumentException $e) {
            $response = new SlimResponse(400);
            $response->getBody()->write(json_encode(['error' => $e->getMessage()]));
            return $response->withHeader('Content-Type', 'application/json');
        } catch (\Exception $e) {
            $response = new SlimResponse(500);
            $response->getBody()->write(json_encode(['error' => $e->getMessage()]));
            return $response->withHeader('Content-Type', 'application/json');
        }
    }
}
