<?php

use Illuminate\Support\Facades\Route;

// This file is not loaded when web routes are disabled
// All routes are handled by the frontend React application
// API routes are available at /api/*

// If this route is somehow accessed, return JSON error
Route::any('{any}', function () {
    return response()->json([
        'message' => 'This is an API-only application. Please use the frontend application or access API endpoints at /api/*',
        'api_documentation' => '/api',
    ], 404);
})->where('any', '.*');
