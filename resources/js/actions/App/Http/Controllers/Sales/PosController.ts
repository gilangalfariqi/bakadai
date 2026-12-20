import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Sales\PosController::index
 * @see app/Http/Controllers/Sales/PosController.php:26
 * @route '/dashboard/pos'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/pos',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Sales\PosController::index
 * @see app/Http/Controllers/Sales/PosController.php:26
 * @route '/dashboard/pos'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Sales\PosController::index
 * @see app/Http/Controllers/Sales/PosController.php:26
 * @route '/dashboard/pos'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Sales\PosController::index
 * @see app/Http/Controllers/Sales/PosController.php:26
 * @route '/dashboard/pos'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Sales\PosController::checkout
 * @see app/Http/Controllers/Sales/PosController.php:46
 * @route '/dashboard/pos/checkout'
 */
export const checkout = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: checkout.url(options),
    method: 'post',
})

checkout.definition = {
    methods: ["post"],
    url: '/dashboard/pos/checkout',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Sales\PosController::checkout
 * @see app/Http/Controllers/Sales/PosController.php:46
 * @route '/dashboard/pos/checkout'
 */
checkout.url = (options?: RouteQueryOptions) => {
    return checkout.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Sales\PosController::checkout
 * @see app/Http/Controllers/Sales/PosController.php:46
 * @route '/dashboard/pos/checkout'
 */
checkout.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: checkout.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Sales\PosController::dailyClosing
 * @see app/Http/Controllers/Sales/PosController.php:137
 * @route '/dashboard/pos/daily-closing'
 */
export const dailyClosing = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: dailyClosing.url(options),
    method: 'post',
})

dailyClosing.definition = {
    methods: ["post"],
    url: '/dashboard/pos/daily-closing',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Sales\PosController::dailyClosing
 * @see app/Http/Controllers/Sales/PosController.php:137
 * @route '/dashboard/pos/daily-closing'
 */
dailyClosing.url = (options?: RouteQueryOptions) => {
    return dailyClosing.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Sales\PosController::dailyClosing
 * @see app/Http/Controllers/Sales/PosController.php:137
 * @route '/dashboard/pos/daily-closing'
 */
dailyClosing.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: dailyClosing.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Sales\PosController::offlineSync
 * @see app/Http/Controllers/Sales/PosController.php:96
 * @route '/internal/pos/offline-sync'
 */
export const offlineSync = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: offlineSync.url(options),
    method: 'post',
})

offlineSync.definition = {
    methods: ["post"],
    url: '/internal/pos/offline-sync',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Sales\PosController::offlineSync
 * @see app/Http/Controllers/Sales/PosController.php:96
 * @route '/internal/pos/offline-sync'
 */
offlineSync.url = (options?: RouteQueryOptions) => {
    return offlineSync.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Sales\PosController::offlineSync
 * @see app/Http/Controllers/Sales/PosController.php:96
 * @route '/internal/pos/offline-sync'
 */
offlineSync.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: offlineSync.url(options),
    method: 'post',
})
const PosController = { index, checkout, dailyClosing, offlineSync }

export default PosController