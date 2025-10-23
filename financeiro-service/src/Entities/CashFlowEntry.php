<?php

namespace App\Entities;

use DateTimeImmutable;
use Doctrine\ORM\Mapping as ORM;

#[ORM\Entity]
#[ORM\Table(name: 'cash_flow')]
class CashFlowEntry
{
    #[ORM\Id]
    #[ORM\GeneratedValue]
    #[ORM\Column(type: 'integer')]
    private int $id;

    #[ORM\Column(type: 'string', length: 80)]
    private string $accountName;

    #[ORM\Column(type: 'string', length: 10)]
    private string $type;

    #[ORM\Column(type: 'decimal', precision: 12, scale: 2)]
    private string $amount;

    #[ORM\Column(type: 'date_immutable')]
    private DateTimeImmutable $date;

    #[ORM\Column(type: 'string', length: 200, nullable: true)]
    private ?string $description = null;

    #[ORM\Column(type: 'string', length: 40, nullable: true)]
    private ?string $referenceType = null;

    #[ORM\Column(type: 'string', length: 60, nullable: true)]
    private ?string $referenceId = null;

    public function __construct()
    {
        $this->date = new DateTimeImmutable();
    }

    public function setAccountName(string $accountName): self
    {
        $this->accountName = $accountName;
        return $this;
    }

    public function setType(string $type): self
    {
        $this->type = $type;
        return $this;
    }

    public function setAmount(float $amount): self
    {
        $this->amount = number_format($amount, 2, '.', '');
        return $this;
    }

    public function setDate(DateTimeImmutable $date): self
    {
        $this->date = $date;
        return $this;
    }

    public function setDescription(?string $description): self
    {
        $this->description = $description;
        return $this;
    }

    public function setReference(?string $type, ?string $id): self
    {
        $this->referenceType = $type;
        $this->referenceId = $id;
        return $this;
    }

    public function toArray(): array
    {
        return [
            'id' => $this->id,
            'accountName' => $this->accountName,
            'type' => $this->type,
            'amount' => (float)$this->amount,
            'date' => $this->date->format('Y-m-d'),
            'description' => $this->description,
            'referenceType' => $this->referenceType,
            'referenceId' => $this->referenceId,
        ];
    }
}
