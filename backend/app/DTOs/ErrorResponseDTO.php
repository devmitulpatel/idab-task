<?php

namespace App\DTOs;

class ErrorResponseDTO
{
    public function __construct(
        public readonly string $message,
        public readonly ?array $errors = null,
        public readonly ?array $data = null,
        public readonly int $status = 422,
    ) {}

    public function toArray(): array
    {
        $response = [
            'message' => $this->message,
        ];

        if ($this->errors) {
            $response['errors'] = $this->errors;
        }

        if ($this->data) {
            $response['data'] = $this->data;
        }

        return $response;
    }
}
