import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::index
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:22
 * @route '/dashboard/ai-geo'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/ai-geo',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::index
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:22
 * @route '/dashboard/ai-geo'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::index
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:22
 * @route '/dashboard/ai-geo'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::index
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:22
 * @route '/dashboard/ai-geo'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})
const aiGeo = {
    index: Object.assign(index, index),
}

export default aiGeo