import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::index
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:25
 * @route '/dashboard/wholesale/pre-orders'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/wholesale/pre-orders',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::index
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:25
 * @route '/dashboard/wholesale/pre-orders'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::index
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:25
 * @route '/dashboard/wholesale/pre-orders'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::index
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:25
 * @route '/dashboard/wholesale/pre-orders'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::store
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:63
 * @route '/dashboard/wholesale/pre-orders'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/wholesale/pre-orders',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::store
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:63
 * @route '/dashboard/wholesale/pre-orders'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::store
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:63
 * @route '/dashboard/wholesale/pre-orders'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::fulfill
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:114
 * @route '/dashboard/wholesale/pre-orders/{preOrder}/fulfill'
 */
export const fulfill = (args: { preOrder: string | { id: string } } | [preOrder: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: fulfill.url(args, options),
    method: 'post',
})

fulfill.definition = {
    methods: ["post"],
    url: '/dashboard/wholesale/pre-orders/{preOrder}/fulfill',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::fulfill
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:114
 * @route '/dashboard/wholesale/pre-orders/{preOrder}/fulfill'
 */
fulfill.url = (args: { preOrder: string | { id: string } } | [preOrder: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { preOrder: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { preOrder: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    preOrder: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        preOrder: typeof args.preOrder === 'object'
                ? args.preOrder.id
                : args.preOrder,
                }

    return fulfill.definition.url
            .replace('{preOrder}', parsedArgs.preOrder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::fulfill
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:114
 * @route '/dashboard/wholesale/pre-orders/{preOrder}/fulfill'
 */
fulfill.post = (args: { preOrder: string | { id: string } } | [preOrder: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: fulfill.url(args, options),
    method: 'post',
})
const PreOrderController = { index, store, fulfill }

export default PreOrderController