import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::store
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:186
 * @route '/dashboard/bookkeeping/period-locks'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/bookkeeping/period-locks',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::store
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:186
 * @route '/dashboard/bookkeeping/period-locks'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::store
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:186
 * @route '/dashboard/bookkeeping/period-locks'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})
const periodLocks = {
    store: Object.assign(store, store),
}

export default periodLocks