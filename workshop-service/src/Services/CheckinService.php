<?php

namespace App\Services;

use App\Repositories\CheckinHistoryRepository;
use App\Repositories\CheckinRepository;
use DateTimeImmutable;
use Psr\Http\Message\UploadedFileInterface;
use RuntimeException;

class CheckinService
{
    public function __construct(
        private CheckinRepository $repository,
        private CheckinHistoryRepository $historyRepository,
        private string $storagePath
    ) {
        $this->storagePath = rtrim($this->storagePath, '/');
        if (!is_dir($this->storagePath)) {
            mkdir($this->storagePath, 0775, true);
        }
    }

    public function list(): array
    {
        return array_map(
            static fn($checkin) => $checkin->toArray(),
            $this->repository->listRecent()
        );
    }

    public function create(array $payload): array
    {
        $checkin = $this->repository->create($payload);
        $this->historyRepository->record($checkin, ['after' => $checkin->toArray()], 'create');

        return $checkin->toArray();
    }

    public function attachPhoto(int $checkinId, UploadedFileInterface $file, ?string $label = null): array
    {
        $checkin = $this->repository->find($checkinId);
        if (!$checkin) {
            throw new RuntimeException('Check-in não encontrado');
        }

        if ($file->getError() !== UPLOAD_ERR_OK) {
            throw new RuntimeException('Falha ao receber o arquivo.');
        }

        $directory = $this->ensureCheckinDirectory($checkinId);
        $originalName = $file->getClientFilename() ?: 'foto';
        $extension = pathinfo($originalName, PATHINFO_EXTENSION);
        try {
            $safeBase = bin2hex(random_bytes(8));
        } catch (\Exception) {
            $safeBase = uniqid('', true);
        }
        $targetName = $extension ? sprintf('%s.%s', $safeBase, strtolower($extension)) : $safeBase;
        $targetPath = $directory . '/' . $targetName;

        $file->moveTo($targetPath);

        $photoEntry = [
            'url' => sprintf('/workshop/api/checkins/%d/photos/%s', $checkinId, $targetName),
            'originalName' => $originalName,
            'mimeType' => $file->getClientMediaType(),
            'label' => $label ? trim($label) : null,
            'storedAt' => (new DateTimeImmutable())->format(DATE_ATOM),
        ];

        $this->repository->appendPhoto($checkin, $photoEntry);
        $this->historyRepository->record($checkin, ['photo' => $photoEntry, 'after' => $checkin->toArray()], 'photo_upload');

        return $photoEntry;
    }

    public function update(int $checkinId, array $payload): array
    {
        $checkin = $this->repository->find($checkinId);
        if (!$checkin) {
            throw new RuntimeException('Check-in não encontrado');
        }

        $before = $checkin->toArray();
        $updated = $this->repository->update($checkin, $payload);
        $after = $updated->toArray();

        $this->historyRepository->record($updated, ['before' => $before, 'after' => $after], 'update');

        return $after;
    }

    public function history(int $checkinId): array
    {
        $checkin = $this->repository->find($checkinId);
        if (!$checkin) {
            throw new RuntimeException('Check-in não encontrado');
        }

        return array_map(
            static fn($entry) => $entry->toArray(),
            $this->historyRepository->listForCheckin($checkin)
        );
    }

    private function ensureCheckinDirectory(int $checkinId): string
    {
        $path = rtrim($this->storagePath, '/') . '/' . $checkinId;
        if (!is_dir($this->storagePath)) {
            if (!mkdir($this->storagePath, 0775, true) && !is_dir($this->storagePath)) {
                throw new RuntimeException('Não foi possível criar diretório de fotos.');
            }
        }
        if (!is_dir($path)) {
            if (!mkdir($path, 0775, true) && !is_dir($path)) {
                throw new RuntimeException('Não foi possível criar diretório para armazenar fotos.');
            }
        }

        return $path;
    }
}
