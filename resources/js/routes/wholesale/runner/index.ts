import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::store
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:149
 * @route '/dashboard/kiosk-runner'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/kiosk-runner',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::store
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:149
 * @route '/dashboard/kiosk-runner'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::store
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:149
 * @route '/dashboard/kiosk-runner'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::receive
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:175
 * @route '/dashboard/kiosk-runner/{restockRequest}/receive'
 */
export const receive = (args: { restockRequest: string | { id: string } } | [restockRequest: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: receive.url(args, options),
    method: 'post',
})

receive.definition = {
    methods: ["post"],
    url: '/dashboard/kiosk-runner/{restockRequest}/receive',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::receive
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:175
 * @route '/dashboard/kiosk-runner/{restockRequest}/receive'
 */
receive.url = (args: { restockRequest: string | { id: string } } | [restockRequest: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { restockRequest: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { restockRequest: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    restockRequest: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        restockRequest: typeof args.restockRequest === 'object'
                ? args.restockRequest.id
                : args.restockRequest,
                }

    return receive.definition.url
            .replace('{restockRequest}', parsedArgs.restockRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::receive
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:175
 * @route '/dashboard/kiosk-runner/{restockRequest}/receive'
 */
receive.post = (args: { restockRequest: string | { id: string } } | [restockRequest: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: receive.url(args, options),
    method: 'post',
})
const runner = {
    store: Object.assign(store, store),
receive: Object.assign(receive, receive),
}

export default runner