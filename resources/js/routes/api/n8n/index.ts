import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Api\N8nDailyDigestController::__invoke
 * @see app/Http/Controllers/Api/N8nDailyDigestController.php:18
 * @route '/api/internal/n8n/daily-digest'
 */
export const dailyDigest = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dailyDigest.url(options),
    method: 'get',
})

dailyDigest.definition = {
    methods: ["get","head"],
    url: '/api/internal/n8n/daily-digest',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Api\N8nDailyDigestController::__invoke
 * @see app/Http/Controllers/Api/N8nDailyDigestController.php:18
 * @route '/api/internal/n8n/daily-digest'
 */
dailyDigest.url = (options?: RouteQueryOptions) => {
    return dailyDigest.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Api\N8nDailyDigestController::__invoke
 * @see app/Http/Controllers/Api/N8nDailyDigestController.php:18
 * @route '/api/internal/n8n/daily-digest'
 */
dailyDigest.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: dailyDigest.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Api\N8nDailyDigestController::__invoke
 * @see app/Http/Controllers/Api/N8nDailyDigestController.php:18
 * @route '/api/internal/n8n/daily-digest'
 */
dailyDigest.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: dailyDigest.url(options),
    method: 'head',
})
const n8n = {
    dailyDigest: Object.assign(dailyDigest, dailyDigest),
}

export default n8n