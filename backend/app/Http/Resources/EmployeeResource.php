<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class EmployeeResource extends JsonResource
{
    /**
     * Transform the resource into an array.
     *
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'name' => $this->name,
            'email' => $this->email,
            'role' => $this->role,
            'status' => $this->status,
            'status_badge' => [
                'label' => $this->status,
                'color' => $this->status === 'Active' ? 'green' : 'red',
            ],
            'shift_count' => $this->when(
                isset($this->rotas_count) || $this->relationLoaded('rotas'),
                $this->rotas_count ?? ($this->relationLoaded('rotas') ? $this->rotas->count() : 0)
            ),
            'rotas' => RotaResource::collection($this->whenLoaded('rotas')),
            'created_at' => $this->created_at?->toISOString(),
            'updated_at' => $this->updated_at?->toISOString(),
        ];
    }
}
