import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Inventory\StockController::store
 * @see app/Http/Controllers/Inventory/StockController.php:209
 * @route '/dashboard/stock/returns-resi'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/stock/returns-resi',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Inventory\StockController::store
 * @see app/Http/Controllers/Inventory/StockController.php:209
 * @route '/dashboard/stock/returns-resi'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Inventory\StockController::store
 * @see app/Http/Controllers/Inventory/StockController.php:209
 * @route '/dashboard/stock/returns-resi'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})
const returnsResi = {
    store: Object.assign(store, store),
}

export default returnsResi