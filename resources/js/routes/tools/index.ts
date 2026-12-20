import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::marginSimulator
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:277
 * @route '/dashboard/tools/margin-simulator'
 */
export const marginSimulator = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: marginSimulator.url(options),
    method: 'get',
})

marginSimulator.definition = {
    methods: ["get","head"],
    url: '/dashboard/tools/margin-simulator',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::marginSimulator
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:277
 * @route '/dashboard/tools/margin-simulator'
 */
marginSimulator.url = (options?: RouteQueryOptions) => {
    return marginSimulator.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::marginSimulator
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:277
 * @route '/dashboard/tools/margin-simulator'
 */
marginSimulator.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: marginSimulator.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::marginSimulator
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:277
 * @route '/dashboard/tools/margin-simulator'
 */
marginSimulator.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: marginSimulator.url(options),
    method: 'head',
})
const tools = {
    marginSimulator: Object.assign(marginSimulator, marginSimulator),
}

export default tools