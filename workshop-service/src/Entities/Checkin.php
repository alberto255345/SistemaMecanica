<?php

namespace App\Entities;

use DateTimeImmutable;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'checkins')]
#[ORM\HasLifecycleCallbacks]
class Checkin
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'integer')]
    private int $id;

    #[ORM\ManyToOne(targetEntity: Client::class)]
    #[ORM\JoinColumn(nullable: false)]
    private Client $client;

    #[ORM\ManyToOne(targetEntity: Vehicle::class)]
    #[ORM\JoinColumn(nullable: false)]
    private Vehicle $vehicle;

    #[ORM\ManyToOne(targetEntity: ServiceOrder::class)]
    #[ORM\JoinColumn(name: 'service_order_id', referencedColumnName: 'id', nullable: true, onDelete: 'SET NULL')]
    private ?ServiceOrder $serviceOrder = null;

    #[ORM\Column(type: 'datetime_immutable')]
    private DateTimeImmutable $arrivedAt;

    #[ORM\Column(type: 'json', nullable: true)]
    private ?array $checklist = null;

    #[ORM\Column(type: 'text', nullable: true)]
    private ?string $notes = null;

    #[ORM\Column(type: 'json', nullable: true)]
    private ?array $damages = null;

    #[ORM\Column(type: 'json', nullable: true)]
    private ?array $photos = null;

    #[ORM\Column(type: 'datetime_immutable')]
    private DateTimeImmutable $createdAt;

    #[ORM\Column(type: 'datetime_immutable')]
    private DateTimeImmutable $updatedAt;

    public function __construct()
    {
        $this->arrivedAt = new DateTimeImmutable();
    }

    #[ORM\PrePersist]
    public function onPersist(): void
    {
        $now = new DateTimeImmutable();
        $this->createdAt = $now;
        $this->updatedAt = $now;
    }

    #[ORM\PreUpdate]
    public function onUpdate(): void
    {
        $this->updatedAt = new DateTimeImmutable();
    }

    public function getId(): int
    {
        return $this->id;
    }

    public function setClient(Client $client): self
    {
        $this->client = $client;
        return $this;
    }

    public function setVehicle(Vehicle $vehicle): self
    {
        $this->vehicle = $vehicle;
        return $this;
    }

    public function setServiceOrder(?ServiceOrder $serviceOrder): self
    {
        $this->serviceOrder = $serviceOrder;
        return $this;
    }

    public function setArrivedAt(DateTimeImmutable $arrivedAt): self
    {
        $this->arrivedAt = $arrivedAt;
        return $this;
    }

    public function setChecklist(?array $checklist): self
    {
        $this->checklist = $checklist;
        return $this;
    }

    public function setNotes(?string $notes): self
    {
        $this->notes = $notes;
        return $this;
    }

    public function setDamages(?array $damages): self
    {
        $this->damages = $damages;
        return $this;
    }

    public function getDamages(): ?array
    {
        return $this->damages;
    }

    public function setPhotos(?array $photos): self
    {
        $this->photos = $photos;
        return $this;
    }

    public function getPhotos(): ?array
    {
        return $this->photos;
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'clientId' => $this->client->getId(),
            'vehicleId' => $this->vehicle->getId(),
            'serviceOrderId' => $this->serviceOrder?->getId(),
            'arrivedAt' => $this->arrivedAt->format(DATE_ATOM),
            'checklist' => $this->checklist,
            'notes' => $this->notes,
            'damages' => $this->damages,
            'photos' => $this->photos,
            'createdAt' => $this->createdAt->format(DATE_ATOM),
            'updatedAt' => $this->updatedAt->format(DATE_ATOM),
        ];
    }
}
