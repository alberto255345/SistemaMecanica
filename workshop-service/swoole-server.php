<?php

use Nyholm\Psr7\Factory\Psr17Factory;
use Nyholm\Psr7Server\ServerRequestCreator;
use Psr\Http\Message\ResponseInterface;
use Swoole\Http\Request as SwooleRequest;
use Swoole\Http\Response as SwooleResponse;
use Swoole\Http\Server;

require_once __DIR__ . '/vendor/autoload.php';

$app = require __DIR__ . '/bootstrap/app.php';

$psr17Factory = new Psr17Factory();
$serverRequestCreator = new ServerRequestCreator(
    $psr17Factory,
    $psr17Factory,
    $psr17Factory,
    $psr17Factory
);

function emitResponse(SwooleResponse $response, ResponseInterface $psrResponse): void
{
    $response->setStatusCode($psrResponse->getStatusCode());

    foreach ($psrResponse->getHeaders() as $name => $values) {
        foreach ($values as $value) {
            $response->header($name, $value);
        }
    }

    $body = $psrResponse->getBody();
    if ($body->isSeekable()) {
        $body->rewind();
    }
    $response->end($body->getContents());
}

$server = new Server('0.0.0.0', 8080);
$server->set([
    'worker_num' => swoole_cpu_num(),
    'max_request' => 1000,
]);

$server->on('request', function (SwooleRequest $request, SwooleResponse $response) use ($app, $serverRequestCreator, $psr17Factory) {
    try {
        $server = [];
        foreach (($request->server ?? []) as $key => $value) {
            $server[strtoupper($key)] = $value;
        }

        $psrRequest = $serverRequestCreator->fromArrays(
            $server,
            $request->header ?? [],
            $request->cookie ?? [],
            $request->get ?? [],
            $request->post ?? [],
            $request->files ?? []
        );

        $rawContent = $request->rawContent();
        $psrRequest = $psrRequest->withBody(
            $psr17Factory->createStream($rawContent !== false ? $rawContent : '')
        );

        $psrResponse = $app->handle($psrRequest);
        emitResponse($response, $psrResponse);
    } catch (Throwable $exception) {
        $response->setStatusCode(500);
        $response->header('Content-Type', 'application/json');
        $response->end(json_encode([
            'error' => 'Internal Server Error',
            'message' => $exception->getMessage(),
        ]));
    }
});

$server->start();
