<?php

namespace App\Http\Controllers;

use App\Models\SurveyResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use App\Services\SurveyStorage;

/**
 * AdminController
 * Private admin endpoints for authentication and analytics.
 * Security:
 * - Login exchanges a secret for a stateless token derived from HMAC(secret, app_key).
 * - All other admin endpoints are protected by the 'admin' middleware (see AdminAuth).
 */
class AdminController extends Controller
{
    /**
     * login
     * Exchange the provided admin secret for a bearer token.
     * - In production, ADMIN_SECRET must be configured in the environment.
     * - In development, if the frontend is using the fallback, you may also use "mock-admin-token".
     *
     * Request Body:
     * - secret: string (required)
     *
     * Response:
     * - { token: string }
     *
     * @param Request $request Incoming HTTP request
     * @return JsonResponse
     */
    public function login(Request $request): JsonResponse
    {
        $request->validate([
            'secret' => ['required', 'string'],
        ]);

        $provided = (string) $request->string('secret');
        $envSecret = (string) env('ADMIN_SECRET', 'admin');
        $appKey = (string) config('app.key', 'key');

        if (! hash_equals($envSecret, $provided)) {
            return response()->json(['message' => 'Invalid secret'], 401);
        }

        // Deterministic token so the middleware can verify without state.
        $token = hash_hmac('sha256', $envSecret, $appKey);

        return response()->json(['token' => $token]);
    }

    /**
     * responses
     * List all survey responses for admin review.
     *
     * Response:
     * - Array of items: { token, email, answers: Record<number,string|number>, createdAt }
     *
     * @return JsonResponse
     */
    public function responses(): JsonResponse
    {
        try {
            $items = SurveyResponse::query()
                ->orderByDesc('id')
                ->get(['token', 'email', 'answers', 'created_at'])
                ->map(function (SurveyResponse $sr) {
                    return [
                        'token' => $sr->token,
                        'email' => $sr->email,
                        'answers' => $sr->answers,
                        'createdAt' => $sr->created_at?->toISOString(),
                    ];
                })
                ->all();

            return response()->json($items);
        } catch (\Throwable $e) {
            // Fallback to file storage when DB is unavailable
            $items = SurveyStorage::allResponses();
            return response()->json($items);
        }
    }

    /**
     * stats
     * Compute aggregated statistics for charts:
     * - Equipment: frequency distributions for Q6, Q7, Q10 (Pie charts).
     * - Quality: average scores for Q11..Q15 (Radar chart).
     *
     * Response:
     * {
     *   equipment: {
     *     q6: { label: count, ... },
     *     q7: { label: count, ... },
     *     q10:{ label: count, ... }
     *   },
     *   quality: { q11:number,q12:number,q13:number,q14:number,q15:number, count:number }
     * }
     *
     * @return JsonResponse
     */
    public function stats(): JsonResponse
    {
        $equip = ['q6' => [], 'q7' => [], 'q10' => []];
        $quality = ['q11' => 0, 'q12' => 0, 'q13' => 0, 'q14' => 0, 'q15' => 0, 'count' => 0];

        try {
            $responses = SurveyResponse::query()->get(['answers']);
            foreach ($responses as $row) {
                $a = (array) ($row->answers ?? []);

                foreach (['6', '7', '10'] as $k) {
                    if (array_key_exists($k, $a) && $a[$k] !== null && $a[$k] !== '') {
                        $label = (string) $a[$k];
                        $equip["q{$k}"][$label] = ($equip["q{$k}"][$label] ?? 0) + 1;
                    }
                }

                $hasAny = false;
                foreach (['11', '12', '13', '14', '15'] as $k) {
                    if (array_key_exists($k, $a)) {
                        $v = (float) $a[$k];
                        if (!is_nan($v)) {
                            $quality["q{$k}"] += $v;
                            $hasAny = true;
                        }
                    }
                }
                if ($hasAny) {
                    $quality['count'] += 1;
                }
            }
        } catch (\Throwable $e) {
            // Fallback to file storage
            $rows = SurveyStorage::allResponses();
            foreach ($rows as $row) {
                $a = (array) ($row['answers'] ?? []);

                foreach (['6', '7', '10'] as $k) {
                    if (array_key_exists($k, $a) && $a[$k] !== null && $a[$k] !== '') {
                        $label = (string) $a[$k];
                        $equip["q{$k}"][$label] = ($equip["q{$k}"][$label] ?? 0) + 1;
                    }
                }

                $hasAny = false;
                foreach (['11', '12', '13', '14', '15'] as $k) {
                    if (array_key_exists($k, $a)) {
                        $v = (float) $a[$k];
                        if (!is_nan($v)) {
                            $quality["q{$k}"] += $v;
                            $hasAny = true;
                        }
                    }
                }
                if ($hasAny) {
                    $quality['count'] += 1;
                }
            }
        }

        return response()->json([
            'equipment' => $equip,
            'quality' => $quality,
        ]);
    }
}