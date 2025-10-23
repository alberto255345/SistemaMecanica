<?php

namespace App\Entities;

use DateTimeImmutable;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'reservations')]
#[ORM\HasLifecycleCallbacks]
class Reservation
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'integer')]
    private int $id;

    #[ORM\ManyToOne(targetEntity: Product::class)]
    #[ORM\JoinColumn(nullable: false)]
    private Product $product;

    #[ORM\Column(type: 'string', length: 30)]
    private string $status = 'active';

    #[ORM\Column(type: 'decimal', precision: 12, scale: 2)]
    private string $quantity;

    #[ORM\Column(type: 'string', length: 60, nullable: true)]
    private ?string $reference = null;

    #[ORM\Column(type: 'string', length: 30, nullable: true)]
    private ?string $referenceType = null;

    #[ORM\Column(type: 'datetime_immutable')]
    private DateTimeImmutable $createdAt;

    #[ORM\Column(type: 'datetime_immutable')]
    private DateTimeImmutable $updatedAt;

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

    public function setProduct(Product $product): self
    {
        $this->product = $product;
        return $this;
    }

    public function setStatus(string $status): self
    {
        $this->status = $status;
        return $this;
    }

    public function setQuantity(float $quantity): self
    {
        $this->quantity = number_format($quantity, 2, '.', '');
        return $this;
    }

    public function setReference(?string $reference): self
    {
        $this->reference = $reference;
        return $this;
    }

    public function setReferenceType(?string $type): self
    {
        $this->referenceType = $type;
        return $this;
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'productId' => $this->product->getId(),
            'product' => [
                'id' => $this->product->getId(),
                'name' => $this->product->getName(),
                'sku' => $this->product->getSku(),
                'unit' => $this->product->getUnit(),
            ],
            'status' => $this->status,
            'quantity' => (float)$this->quantity,
            'reference' => $this->reference,
            'referenceType' => $this->referenceType,
            'createdAt' => $this->createdAt->format(DATE_ATOM),
            'updatedAt' => $this->updatedAt->format(DATE_ATOM),
        ];
    }
}
