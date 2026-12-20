import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Inventory\StockController::store
 * @see app/Http/Controllers/Inventory/StockController.php:79
 * @route '/dashboard/stock/in-out'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/stock/in-out',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Inventory\StockController::store
 * @see app/Http/Controllers/Inventory/StockController.php:79
 * @route '/dashboard/stock/in-out'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Inventory\StockController::store
 * @see app/Http/Controllers/Inventory/StockController.php:79
 * @route '/dashboard/stock/in-out'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})
const inOut = {
    store: Object.assign(store, store),
}

export default inOut