<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * CreateSurveyResponsesTable
 * Migration to create the survey_responses table:
 * - token: opaque UUIDv4, unique
 * - email: respondent email (validated at API layer)
 * - answers: JSON payload of answers keyed by question number
 * - timestamps: created_at, updated_at
 */
return new class extends Migration
{
    /**
     * Run the migrations.
     * Creates the survey_responses table with required columns and indexes.
     */
    public function up(): void
    {
        Schema::create('survey_responses', function (Blueprint $table) {
            $table->id();
            $table->uuid('token')->unique()->comment('Opaque token for retrieval without exposing user IDs');
            $table->string('email', 255)->comment('Respondent email (Q1)');
            $table->json('answers')->comment('Answers keyed by question number as JSON');
            $table->timestamps();

            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     * Drops the survey_responses table.
     */
    public function down(): void
    {
        Schema::dropIfExists('survey_responses');
    }
};