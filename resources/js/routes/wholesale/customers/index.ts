import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::store
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:77
 * @route '/dashboard/wholesale/customers'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/wholesale/customers',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::store
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:77
 * @route '/dashboard/wholesale/customers'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::store
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:77
 * @route '/dashboard/wholesale/customers'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})
const customers = {
    store: Object.assign(store, store),
}

export default customers