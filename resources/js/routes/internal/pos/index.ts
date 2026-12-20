import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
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
const pos = {
    offlineSync: Object.assign(offlineSync, offlineSync),
}

export default pos