<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\SurveyController;
use App\Http\Controllers\AdminController;

/**
 * API Routes
 * Public:
 *  - POST /api/surveys: Submit a survey and receive an opaque token.
 *  - GET  /api/surveys/{token}: Retrieve a submitted survey by its token.
 *
 * Admin (protected by 'admin' middleware):
 *  - POST /api/admin/login: Exchange the admin secret for a stateless token.
 *  - GET  /api/admin/responses: List all responses.
 *  - GET  /api/admin/stats: Aggregated statistics for charts.
 */

// Health check for API (optional)
Route::get('/health', fn () => response()->json(['status' => 'ok']));

// Public survey endpoints
Route::post('/surveys', [SurveyController::class, 'store']);
Route::get('/surveys/{token}', [SurveyController::class, 'show']);

// Admin authentication and data endpoints
Route::post('/admin/login', [AdminController::class, 'login']);
Route::middleware('admin')->group(function () {
    Route::get('/admin/responses', [AdminController::class, 'responses']);
    Route::get('/admin/stats', [AdminController::class, 'stats']);
});