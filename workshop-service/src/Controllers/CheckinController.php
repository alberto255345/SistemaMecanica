<?php

namespace App\Controllers;

use App\Services\CheckinService;
use Psr\Http\Message\ResponseInterface as Response;
use Psr\Http\Message\ServerRequestInterface as Request;
use Psr\Http\Message\UploadedFileInterface;
use RuntimeException;

class CheckinController
{
    public function __construct(private CheckinService $service)
    {
    }

    public function list(Request $request, Response $response): Response
    {
        $checkins = $this->service->list();
        $response->getBody()->write(json_encode($checkins));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function create(Request $request, Response $response): Response
    {
        $payload = $request->getParsedBody() ?? [];

        try {
            $checkin = $this->service->create($payload);
        } catch (RuntimeException $exception) {
            $response->getBody()->write(json_encode(['error' => $exception->getMessage()]));
            return $response
                ->withStatus(400)
                ->withHeader('Content-Type', 'application/json');
        }

        $response->getBody()->write(json_encode($checkin));
        return $response
            ->withStatus(201)
            ->withHeader('Content-Type', 'application/json');
    }

    public function update(Request $request, Response $response, array $args): Response
    {
        $id = (int)$args['id'];
        $payload = $request->getParsedBody() ?? [];

        try {
            $checkin = $this->service->update($id, $payload);
        } catch (RuntimeException $exception) {
            $response->getBody()->write(json_encode(['error' => $exception->getMessage()]));
            return $response
                ->withStatus(400)
                ->withHeader('Content-Type', 'application/json');
        }

        $response->getBody()->write(json_encode($checkin));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function history(Request $request, Response $response, array $args): Response
    {
        $id = (int)$args['id'];

        try {
            $history = $this->service->history($id);
        } catch (RuntimeException $exception) {
            $response->getBody()->write(json_encode(['error' => $exception->getMessage()]));
            return $response
                ->withStatus(404)
                ->withHeader('Content-Type', 'application/json');
        }

        $response->getBody()->write(json_encode($history));
        return $response->withHeader('Content-Type', 'application/json');
    }

    public function uploadPhoto(Request $request, Response $response, array $args): Response
    {
        $checkinId = (int)$args['id'];
        $uploadedFiles = $request->getUploadedFiles();
        $photo = $uploadedFiles['photo'] ?? null;

        if (!$photo instanceof UploadedFileInterface) {
            $response->getBody()->write(json_encode(['error' => 'Arquivo "photo" é obrigatório.']));
            return $response
                ->withStatus(422)
                ->withHeader('Content-Type', 'application/json');
        }

        $parsedBody = $request->getParsedBody() ?? [];
        $label = is_array($parsedBody) ? ($parsedBody['label'] ?? null) : null;

        try {
            $photoEntry = $this->service->attachPhoto($checkinId, $photo, $label);
        } catch (RuntimeException $exception) {
            $response->getBody()->write(json_encode(['error' => $exception->getMessage()]));
            return $response
                ->withStatus(400)
                ->withHeader('Content-Type', 'application/json');
        }

        $response->getBody()->write(json_encode($photoEntry));
        return $response
            ->withStatus(201)
            ->withHeader('Content-Type', 'application/json');
    }
}
