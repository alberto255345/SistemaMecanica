<?php

namespace App\Controllers;

use App\Services\BrandService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Slim\Psr7\Response as SlimResponse;

class BrandController
{
    public function __construct(
        private BrandService $brandService
    ) {
    }

    public function list(Request $request, Response $response): Response
    {
        try {
            $query = $request->getQueryParams()['q'] ?? '';
            
            if ($query) {
                $brands = $this->brandService->search($query);
            } else {
                $brands = $this->brandService->list();
            }

            $response->getBody()->write(json_encode($brands));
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
            
            if (!isset($data['name'])) {
                $response = new SlimResponse(400);
                $response->getBody()->write(json_encode(['error' => 'Nome é obrigatório']));
                return $response->withHeader('Content-Type', 'application/json');
            }

            $brand = $this->brandService->create($data);
            
            $response = new SlimResponse(201);
            $response->getBody()->write(json_encode($brand));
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

            $brand = $this->brandService->update($id, $data);
            
            $response->getBody()->write(json_encode($brand));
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
            $this->brandService->delete($id);
            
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
