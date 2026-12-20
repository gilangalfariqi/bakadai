import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\N8nDailyDigestController::__invoke
 * @see app/Http/Controllers/Api/N8nDailyDigestController.php:18
 * @route '/api/internal/n8n/daily-digest'
 */
const N8nDailyDigestController = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: N8nDailyDigestController.url(options),
    method: 'get',
})

N8nDailyDigestController.definition = {
    methods: ["get","head"],
    url: '/api/internal/n8n/daily-digest',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\N8nDailyDigestController::__invoke
 * @see app/Http/Controllers/Api/N8nDailyDigestController.php:18
 * @route '/api/internal/n8n/daily-digest'
 */
N8nDailyDigestController.url = (options?: RouteQueryOptions) => {
    return N8nDailyDigestController.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\N8nDailyDigestController::__invoke
 * @see app/Http/Controllers/Api/N8nDailyDigestController.php:18
 * @route '/api/internal/n8n/daily-digest'
 */
N8nDailyDigestController.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: N8nDailyDigestController.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\N8nDailyDigestController::__invoke
 * @see app/Http/Controllers/Api/N8nDailyDigestController.php:18
 * @route '/api/internal/n8n/daily-digest'
 */
N8nDailyDigestController.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: N8nDailyDigestController.url(options),
    method: 'head',
})
export default N8nDailyDigestController