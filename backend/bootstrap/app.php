<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        api: __DIR__.'/../routes/api.php',
        apiPrefix: 'api',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withSchedule(function (\Illuminate\Console\Scheduling\Schedule $schedule): void {
        // Update shift statuses and auto-assign employees every hour
        $schedule->command('shifts:update-statuses --assign')
            ->hourly()
            ->description('Update shift statuses and auto-assign employees to shifts');
    })
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->api(prepend: [
            \Laravel\Sanctum\Http\Middleware\EnsureFrontendRequestsAreStateful::class,
        ]);

        $middleware->alias([
            'verified' => \App\Http\Middleware\EnsureEmailIsVerified::class,
        ]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // Return JSON for all non-API route requests
        $exceptions->render(function (\Illuminate\Routing\Exceptions\InvalidSignatureException $e, $request) {
            return response()->json([
                'message' => 'Invalid signature',
            ], 403);
        });

        // Return JSON for 404 errors (non-API routes)
        $exceptions->render(function (\Symfony\Component\HttpKernel\Exception\NotFoundHttpException $e, $request) {
            // If it's an API request, return standard JSON error
            if ($request->is('api/*')) {
                return response()->json([
                    'message' => 'API endpoint not found',
                ], 404);
            }

            // For non-API requests, return informative message
            return response()->json([
                'message' => 'This is an API-only application. Please use the frontend application.',
                'api_base_url' => url('/api'),
                'frontend_url' => env('FRONTEND_URL', 'http://localhost:5173'),
            ], 404);
        });
    })->create();
