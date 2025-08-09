<?php

return [

    /*
    |--------------------------------------------------------------------------
    | Cross-Origin Resource Sharing (CORS) Configuration
    |--------------------------------------------------------------------------
    |
    | Configure settings for cross-origin requests. We allow the React frontend
    | (Vite dev server) to call the Laravel API during local development.
    |
    */

    /**
     * paths
     * Routes that should accept CORS requests.
     */
    'paths' => ['api/*', 'sanctum/csrf-cookie'],

    /**
     * allowed_methods
     * HTTP methods permitted for cross-origin requests.
     */
    'allowed_methods' => ['*'],

    /**
     * allowed_origins
     * Explicitly allow local dev frontends. You can set FRONTEND_ORIGINS in .env
     * as a comma-separated list, e.g.:
     * FRONTEND_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
     */
    'allowed_origins' => array_filter(array_map('trim', explode(',', env('FRONTEND_ORIGINS', 'http://localhost:5173,http://127.0.0.1:5173')))),

    /**
     * allowed_origins_patterns
     * Optional wildcard matching patterns.
     */
    'allowed_origins_patterns' => [],

    /**
     * allowed_headers
     * Request headers permitted from the browser.
     */
    'allowed_headers' => ['*'],

    /**
     * exposed_headers
     * Response headers exposed to the browser.
     */
    'exposed_headers' => [],

    /**
     * max_age
     * Number of seconds the results of a preflight request can be cached.
     */
    'max_age' => 0,

    /**
     * supports_credentials
     * Allow cookies/credentials (not required for this API).
     */
    'supports_credentials' => false,

];