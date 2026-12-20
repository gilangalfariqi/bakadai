import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::store
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:119
 * @route '/dashboard/wholesale/pack-tiers'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/wholesale/pack-tiers',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::store
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:119
 * @route '/dashboard/wholesale/pack-tiers'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::store
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:119
 * @route '/dashboard/wholesale/pack-tiers'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})
const packTiers = {
    store: Object.assign(store, store),
}

export default packTiers