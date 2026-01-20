<?php

use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\EmployeeController;
use App\Http\Controllers\Api\EmployeeShiftLimitController;
use App\Http\Controllers\Api\EmployeeHoursLimitController;
use App\Http\Controllers\Api\RotaController;
use App\Http\Controllers\Api\SettingsController;
use App\Http\Controllers\Api\ShiftController;
use Illuminate\Support\Facades\Route;

// Auth routes (public)
Route::post('/register', [AuthController::class, 'register']);
Route::post('/login', [AuthController::class, 'login']);

// Settings routes
Route::get('/settings', [SettingsController::class, 'index']); // Public for time display

// Protected routes (require authentication)
Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/user', [AuthController::class, 'user']);
    Route::post('/change-password', [AuthController::class, 'changePassword']);

    // Employee routes
    Route::apiResource('employees', EmployeeController::class);

    // Shift routes
    Route::apiResource('shifts', ShiftController::class);

    // Rota routes
    Route::apiResource('rota', RotaController::class);

    // Shift limit routes
    Route::get('/shift-limits/employee/{employee_id}', [EmployeeShiftLimitController::class, 'getForEmployee']);
    Route::get('/shift-limits/global', [EmployeeShiftLimitController::class, 'getGlobal']);
    Route::apiResource('shift-limits', EmployeeShiftLimitController::class);

    // Hours limit routes
    Route::get('/hours-limits/employee/{employee_id}', [EmployeeHoursLimitController::class, 'getForEmployee']);
    Route::get('/hours-limits/global', [EmployeeHoursLimitController::class, 'getGlobal']);
    Route::apiResource('hours-limits', EmployeeHoursLimitController::class);

    // Settings routes (update requires auth)
    Route::put('/settings', [SettingsController::class, 'update']);
});
