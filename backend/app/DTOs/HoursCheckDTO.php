<?php

namespace App\DTOs;

class HoursCheckDTO
{
    public function __construct(
        public readonly bool $exceeds,
        public readonly float $current_hours,
        public readonly float $new_hours,
        public readonly float $total_hours,
        public readonly int $limit,
    ) {}

    public function toArray(): array
    {
        return [
            'exceeds' => $this->exceeds,
            'current_hours' => $this->current_hours,
            'new_hours' => $this->new_hours,
            'total_hours' => $this->total_hours,
            'limit' => $this->limit,
        ];
    }
}
