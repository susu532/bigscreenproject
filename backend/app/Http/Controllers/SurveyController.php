<?php

namespace App\Http\Controllers;

use App\Models\SurveyResponse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Str;
use Illuminate\Support\Facades\Validator;
use App\Services\SurveyStorage;

/**
 * SurveyController
 * Public endpoints for submitting a survey and fetching a submission by opaque token.
 * Security:
 * - Tokens are opaque (UUIDv4) and do not expose user IDs.
 * - Only email (Q1) is format-validated; all questions are required.
 */
class SurveyController extends Controller
{
    /**
     * store
     * Handle a new survey submission.
     * Validates payload, generates an opaque token, persists, and returns the token.
     * 
     * Expected payload:
     * - email: string (valid email, <=255)
     * - answers: associative array keyed by question numbers ("1".."20") with non-empty values.
     * 
     * @param Request $request - Incoming HTTP request with JSON body.
     * @return JsonResponse
     */
    public function store(Request $request): JsonResponse
    {
        // Base validation: email and answers array
        $validator = Validator::make($request->all(), [
            'email' => ['required', 'string', 'email', 'max:255'],
            'answers' => ['required', 'array'],
        ]);

        if ($validator->fails()) {
            return response()->json([
                'message' => 'Validation failed',
                'errors' => $validator->errors(),
            ], 422);
        }

        $answers = $request->input('answers', []);

        // Enforce that all 20 questions exist and are non-empty
        for ($i = 1; $i <= 20; $i++) {
            $key = (string) $i;
            if (!array_key_exists($key, $answers)) {
                return response()->json([
                    'message' => "Missing answer for question {$i}",
                ], 422);
            }
            $val = $answers[$key];
            if ($val === null || (is_string($val) && trim($val) === '')) {
                return response()->json([
                    'message' => "Answer for question {$i} cannot be empty",
                ], 422);
            }
        }

        // Generate unique opaque token
        $token = (string) Str::uuid();

        // Try database first; fallback to file storage if driver is missing/unavailable.
        try {
            $submission = SurveyResponse::create([
                'token' => $token,
                'email' => (string) $request->string('email'),
                'answers' => $answers,
            ]);

            return response()->json([
                'token' => $submission->token,
            ], 201);
        } catch (\Throwable $e) {
            // Fallback to file-based storage to keep API functional without DB driver
            $fallbackToken = SurveyStorage::saveSubmission((string) $request->string('email'), $answers);

            return response()->json([
                'token' => $fallbackToken,
            ], 201);
        }
    }

    /**
     * show
     * Retrieve a previously submitted survey by its opaque token.
     * 
     * @param string $token - Opaque token string.
     * @return JsonResponse
     */
    public function show(string $token): JsonResponse
    {
        // Attempt DB lookup first
        try {
            $submission = SurveyResponse::where('token', $token)->first();

            if ($submission) {
                return response()->json([
                    'email' => $submission->email,
                    'answers' => $submission->answers,
                    'createdAt' => $submission->created_at?->toISOString(),
                ]);
            }
        } catch (\Throwable $e) {
            // ignore and fallback to file storage
        }

        // Fallback to file storage
        $fallback = SurveyStorage::getByToken($token);
        if ($fallback) {
            return response()->json([
                'email' => $fallback['email'] ?? null,
                'answers' => $fallback['answers'] ?? [],
                'createdAt' => $fallback['createdAt'] ?? null,
            ]);
        }

        return response()->json(['message' => 'Not found'], 404);
    }
}