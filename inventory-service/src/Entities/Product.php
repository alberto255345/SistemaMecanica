<?php

namespace App\Entities;

use DateTimeImmutable;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'products')]
#[ORM\HasLifecycleCallbacks]
class Product
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'integer')]
    private int $id;

    #[ORM\Column(type: 'string', length: 60, unique: true)]
    private string $sku;

    #[ORM\Column(type: 'string', length: 180)]
    private string $name;

    #[ORM\Column(type: 'string', length: 10)]
    private string $unit;

    #[ORM\Column(type: 'decimal', precision: 12, scale: 2)]
    private string $price;

    #[ORM\Column(type: 'decimal', precision: 12, scale: 2)]
    private string $stock = '0.00';

    #[ORM\Column(type: 'decimal', precision: 12, scale: 2, nullable: true)]
    private ?string $minStock = null;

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

    public function setSku(string $sku): self
    {
        $this->sku = $sku;
        return $this;
    }

    public function getId(): int
    {
        return $this->id;
    }

    public function setName(string $name): self
    {
        $this->name = $name;
        return $this;
    }

    public function getName(): string
    {
        return $this->name;
    }

    public function setUnit(string $unit): self
    {
        $this->unit = strtoupper($unit);
        return $this;
    }

    public function getUnit(): string
    {
        return $this->unit;
    }

    public function setPrice(float $price): self
    {
        $this->price = number_format($price, 2, '.', '');
        return $this;
    }

    public function getPrice(): float
    {
        return (float)$this->price;
    }

    public function setStock(float $stock): self
    {
        $this->stock = number_format($stock, 2, '.', '');
        return $this;
    }

    public function adjustStock(float $delta): self
    {
        $current = (float)$this->stock;
        $this->stock = number_format($current + $delta, 2, '.', '');
        return $this;
    }

    public function getStock(): float
    {
        return (float)$this->stock;
    }

    public function getSku(): string
    {
        return $this->sku;
    }

    public function setMinStock(?float $minStock): self
    {
        $this->minStock = $minStock !== null ? number_format($minStock, 2, '.', '') : null;
        return $this;
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'sku' => $this->sku,
            'name' => $this->name,
            'unit' => $this->unit,
            'price' => (float)$this->price,
            'stock' => (float)$this->stock,
            'minStock' => $this->minStock !== null ? (float)$this->minStock : null,
            'createdAt' => $this->createdAt->format(DATE_ATOM),
            'updatedAt' => $this->updatedAt->format(DATE_ATOM),
        ];
    }
}
