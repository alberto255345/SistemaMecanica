<?php

namespace App\Entities;

use DateTimeImmutable;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'inventory_movements')]
class InventoryMovement
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'integer')]
    private int $id;

    #[ORM\ManyToOne(targetEntity: Product::class)]
    #[ORM\JoinColumn(nullable: false)]
    private Product $product;

    #[ORM\Column(type: 'string', length: 10)]
    private string $type;

    #[ORM\Column(type: 'string', length: 20)]
    private string $reason;

    #[ORM\Column(type: 'decimal', precision: 12, scale: 2)]
    private string $quantity;

    #[ORM\Column(type: 'decimal', precision: 12, scale: 2, nullable: true)]
    private ?string $unitPrice = null;

    #[ORM\Column(type: 'string', length: 60, nullable: true)]
    private ?string $reference = null;

    #[ORM\Column(type: 'datetime_immutable')]
    private DateTimeImmutable $movedAt;

    public function __construct()
    {
        $this->movedAt = new DateTimeImmutable();
    }

    public function setProduct(Product $product): self
    {
        $this->product = $product;
        return $this;
    }

    public function setType(string $type): self
    {
        $this->type = $type;
        return $this;
    }

    public function setReason(string $reason): self
    {
        $this->reason = $reason;
        return $this;
    }

    public function setQuantity(float $quantity): self
    {
        $this->quantity = number_format($quantity, 2, '.', '');
        return $this;
    }

    public function setUnitPrice(?float $unitPrice): self
    {
        $this->unitPrice = $unitPrice !== null ? number_format($unitPrice, 2, '.', '') : null;
        return $this;
    }

    public function setReference(?string $reference): self
    {
        $this->reference = $reference;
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
            'type' => $this->type,
            'reason' => $this->reason,
            'quantity' => (float)$this->quantity,
            'unitPrice' => $this->unitPrice !== null ? (float)$this->unitPrice : null,
            'reference' => $this->reference,
            'movedAt' => $this->movedAt->format(DATE_ATOM),
        ];
    }
}
