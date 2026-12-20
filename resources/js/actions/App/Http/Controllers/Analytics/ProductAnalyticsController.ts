import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Analytics\ProductAnalyticsController::index
 * @see app/Http/Controllers/Analytics/ProductAnalyticsController.php:18
 * @route '/dashboard/analytics/products'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/analytics/products',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Analytics\ProductAnalyticsController::index
 * @see app/Http/Controllers/Analytics/ProductAnalyticsController.php:18
 * @route '/dashboard/analytics/products'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Analytics\ProductAnalyticsController::index
 * @see app/Http/Controllers/Analytics/ProductAnalyticsController.php:18
 * @route '/dashboard/analytics/products'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Analytics\ProductAnalyticsController::index
 * @see app/Http/Controllers/Analytics/ProductAnalyticsController.php:18
 * @route '/dashboard/analytics/products'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})
const ProductAnalyticsController = { index }

export default ProductAnalyticsController