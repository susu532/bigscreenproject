<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

/**
 * AdminAuth
 * Simple stateless middleware to guard admin endpoints.
 * - Expects an Authorization: Bearer <token> header.
 * - Accepts either a token generated from the admin secret or the dev fallback "mock-admin-token" (for local use).
 * - No user IDs are exposed or required.
 */
class AdminAuth
{
    /**
     * handle
     * Validate the bearer token for admin endpoints.
     * @param \Illuminate\Http\Request $request - Incoming HTTP request
     * @param \Closure $next - Next middleware/action
     * @return \Symfony\Component\HttpFoundation\Response
     */
    public function handle(Request $request, Closure $next): Response
    {
        $authHeader = $request->header('Authorization', '');
        $token = '';

        if (preg_match('/^Bearer\s+(.+)$/i', $authHeader, $m)) {
            $token = trim($m[1]);
        }

        // Accept the dev fallback token to simplify local development (matches frontend fallback).
        if ($token === 'mock-admin-token') {
            return $next($request);
        }

        // Deterministic HMAC token derived from the admin secret and app key.
        $secret = (string) env('ADMIN_SECRET', 'admin');
        $appKey = (string) config('app.key', 'key');
        $expected = hash_hmac('sha256', $secret, $appKey);

        if (! hash_equals($expected, $token)) {
            return response()->json(['message' => 'Unauthorized'], 401);
        }

        return $next($request);
    }
}