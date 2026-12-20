import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
import periodLocks from './period-locks'
import settlements32456f from './settlements'
import exportMethod from './export'
import apAr from './ap-ar'
/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::index
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:27
 * @route '/dashboard/bookkeeping'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/bookkeeping',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::index
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:27
 * @route '/dashboard/bookkeeping'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::index
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:27
 * @route '/dashboard/bookkeeping'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::index
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:27
 * @route '/dashboard/bookkeeping'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::quickEntry
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:158
 * @route '/dashboard/bookkeeping/quick-entry'
 */
export const quickEntry = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: quickEntry.url(options),
    method: 'post',
})

quickEntry.definition = {
    methods: ["post"],
    url: '/dashboard/bookkeeping/quick-entry',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::quickEntry
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:158
 * @route '/dashboard/bookkeeping/quick-entry'
 */
quickEntry.url = (options?: RouteQueryOptions) => {
    return quickEntry.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::quickEntry
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:158
 * @route '/dashboard/bookkeeping/quick-entry'
 */
quickEntry.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: quickEntry.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::settlements
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:208
 * @route '/dashboard/bookkeeping/settlements'
 */
export const settlements = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: settlements.url(options),
    method: 'get',
})

settlements.definition = {
    methods: ["get","head"],
    url: '/dashboard/bookkeeping/settlements',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::settlements
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:208
 * @route '/dashboard/bookkeeping/settlements'
 */
settlements.url = (options?: RouteQueryOptions) => {
    return settlements.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::settlements
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:208
 * @route '/dashboard/bookkeeping/settlements'
 */
settlements.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: settlements.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::settlements
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:208
 * @route '/dashboard/bookkeeping/settlements'
 */
settlements.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: settlements.url(options),
    method: 'head',
})
const bookkeeping = {
    index: Object.assign(index, index),
quickEntry: Object.assign(quickEntry, quickEntry),
periodLocks: Object.assign(periodLocks, periodLocks),
settlements: Object.assign(settlements, settlements32456f),
export: Object.assign(exportMethod, exportMethod),
apAr: Object.assign(apAr, apAr),
}

export default bookkeeping