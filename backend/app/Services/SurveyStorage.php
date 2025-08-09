<?php

namespace App\Services;

use Illuminate\Support\Str;

/**
 * SurveyStorage
 * File-based fallback storage for survey submissions when the database is unavailable.
 * - Stores submissions in storage/app/surveys.json
 * - Structure: { "<token>": { "email": string, "answers": array, "createdAt": ISO8601 } }
 */
class SurveyStorage
{
    /**
     * filePath
     * Absolute path to the JSON file used for storage.
     * @return string
     */
    protected static function filePath(): string
    {
        return storage_path('app/surveys.json');
    }

    /**
     * readAll
     * Safely read and decode all submissions from the JSON file.
     * @return array<string, array> An associative array keyed by token.
     */
    protected static function readAll(): array
    {
        $path = static::filePath();

        if (!is_file($path)) {
            return [];
        }

        $contents = @file_get_contents($path);
        if ($contents === false || trim($contents) === '') {
            return [];
        }

        $data = json_decode($contents, true);
        return is_array($data) ? $data : [];
    }

    /**
     * writeAll
     * Safely write the entire submissions map to the JSON file with a file lock.
     * @param array<string, array> $data
     * @return void
     */
    protected static function writeAll(array $data): void
    {
        $path = static::filePath();
        $dir = dirname($path);
        if (!is_dir($dir)) {
            @mkdir($dir, 0775, true);
        }

        $fp = fopen($path, 'c+');
        if ($fp === false) {
            // Fallback: attempt direct write without lock
            file_put_contents($path, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
            return;
        }

        try {
            // Exclusive lock
            if (flock($fp, LOCK_EX)) {
                ftruncate($fp, 0);
                rewind($fp);
                fwrite($fp, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
                fflush($fp);
                flock($fp, LOCK_UN);
            } else {
                // If locking fails, fallback to direct write
                file_put_contents($path, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES));
            }
        } finally {
            fclose($fp);
        }
    }

    /**
     * saveSubmission
     * Persist a new submission and return its generated opaque token.
     * @param string $email
     * @param array $answers
     * @return string token
     */
    public static function saveSubmission(string $email, array $answers): string
    {
        $all = static::readAll();
        $token = (string) Str::uuid();

        $all[$token] = [
            'email' => $email,
            'answers' => $answers,
            'createdAt' => now()->toISOString(),
        ];

        static::writeAll($all);
        return $token;
    }

    /**
     * getByToken
     * Retrieve a stored submission by token.
     * @param string $token
     * @return array|null
     */
    public static function getByToken(string $token): ?array
    {
        $all = static::readAll();
        return $all[$token] ?? null;
    }

    /**
     * allResponses
     * Retrieve all stored submissions as a list including their tokens.
     * @return array<int, array{token:string,email:string,answers:array,createdAt:string}>
     */
    public static function allResponses(): array
    {
        $all = static::readAll();
        $rows = [];
        foreach ($all as $token => $payload) {
            $rows[] = array_merge(['token' => $token], $payload);
        }
        // Most recent first by createdAt if present
        usort($rows, function ($a, $b) {
            return strcmp($b['createdAt'] ?? '', $a['createdAt'] ?? '');
        });
        return $rows;
    }
}