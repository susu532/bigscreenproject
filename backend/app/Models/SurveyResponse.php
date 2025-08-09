<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

/**
 * SurveyResponse
 * Eloquent model representing a single submitted survey.
 * - Stores an opaque token (no user ID exposure), respondent email, and answers as JSON.
 * - Answers are cast to array for convenient access.
 */
class SurveyResponse extends Model
{
    /**
     * table
     * Explicit table name (optional; follows conventions).
     * @var string
     */
    protected $table = 'survey_responses';

    /**
     * fillable
     * Mass-assignable attributes for safe creation.
     * @var array<int, string>
     */
    protected $fillable = [
        'token',
        'email',
        'answers',
    ];

    /**
     * casts
     * Define attribute casting for JSON column.
     * @var array<string, string>
     */
    protected $casts = [
        'answers' => 'array',
    ];

    /**
     * timestamps
     * Enable created_at/updated_at timestamps.
     * @var bool
     */
    public $timestamps = true;
}