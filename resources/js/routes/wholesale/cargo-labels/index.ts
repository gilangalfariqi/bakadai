import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::store
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:89
 * @route '/dashboard/wholesale/cargo-labels'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/wholesale/cargo-labels',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::store
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:89
 * @route '/dashboard/wholesale/cargo-labels'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::store
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:89
 * @route '/dashboard/wholesale/cargo-labels'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})
const cargoLabels = {
    store: Object.assign(store, store),
}

export default cargoLabels