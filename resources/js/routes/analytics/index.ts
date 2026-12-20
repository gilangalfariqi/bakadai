import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Analytics\ProductAnalyticsController::products
 * @see app/Http/Controllers/Analytics/ProductAnalyticsController.php:18
 * @route '/dashboard/analytics/products'
 */
export const products = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: products.url(options),
    method: 'get',
})

products.definition = {
    methods: ["get","head"],
    url: '/dashboard/analytics/products',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Analytics\ProductAnalyticsController::products
 * @see app/Http/Controllers/Analytics/ProductAnalyticsController.php:18
 * @route '/dashboard/analytics/products'
 */
products.url = (options?: RouteQueryOptions) => {
    return products.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Analytics\ProductAnalyticsController::products
 * @see app/Http/Controllers/Analytics/ProductAnalyticsController.php:18
 * @route '/dashboard/analytics/products'
 */
products.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: products.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Analytics\ProductAnalyticsController::products
 * @see app/Http/Controllers/Analytics/ProductAnalyticsController.php:18
 * @route '/dashboard/analytics/products'
 */
products.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: products.url(options),
    method: 'head',
})
const analytics = {
    products: Object.assign(products, products),
}

export default analytics