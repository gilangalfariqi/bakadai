import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::index
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:24
 * @route '/dashboard/wholesale/customers'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/wholesale/customers',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::index
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:24
 * @route '/dashboard/wholesale/customers'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::index
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:24
 * @route '/dashboard/wholesale/customers'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::index
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:24
 * @route '/dashboard/wholesale/customers'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::storeCustomer
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:77
 * @route '/dashboard/wholesale/customers'
 */
export const storeCustomer = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCustomer.url(options),
    method: 'post',
})

storeCustomer.definition = {
    methods: ["post"],
    url: '/dashboard/wholesale/customers',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::storeCustomer
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:77
 * @route '/dashboard/wholesale/customers'
 */
storeCustomer.url = (options?: RouteQueryOptions) => {
    return storeCustomer.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::storeCustomer
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:77
 * @route '/dashboard/wholesale/customers'
 */
storeCustomer.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCustomer.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::storePackTier
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:119
 * @route '/dashboard/wholesale/pack-tiers'
 */
export const storePackTier = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePackTier.url(options),
    method: 'post',
})

storePackTier.definition = {
    methods: ["post"],
    url: '/dashboard/wholesale/pack-tiers',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::storePackTier
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:119
 * @route '/dashboard/wholesale/pack-tiers'
 */
storePackTier.url = (options?: RouteQueryOptions) => {
    return storePackTier.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::storePackTier
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:119
 * @route '/dashboard/wholesale/pack-tiers'
 */
storePackTier.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storePackTier.url(options),
    method: 'post',
})
const CustomerAndPackTierController = { index, storeCustomer, storePackTier }

export default CustomerAndPackTierController