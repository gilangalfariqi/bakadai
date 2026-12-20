import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::pnl
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:282
 * @route '/dashboard/bookkeeping/export/pnl.csv'
 */
export const pnl = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: pnl.url(options),
    method: 'get',
})

pnl.definition = {
    methods: ["get","head"],
    url: '/dashboard/bookkeeping/export/pnl.csv',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::pnl
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:282
 * @route '/dashboard/bookkeeping/export/pnl.csv'
 */
pnl.url = (options?: RouteQueryOptions) => {
    return pnl.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::pnl
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:282
 * @route '/dashboard/bookkeeping/export/pnl.csv'
 */
pnl.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: pnl.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::pnl
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:282
 * @route '/dashboard/bookkeeping/export/pnl.csv'
 */
pnl.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: pnl.url(options),
    method: 'head',
})
const exportMethod = {
    pnl: Object.assign(pnl, pnl),
}

export default exportMethod