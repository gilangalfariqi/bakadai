import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::store
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:87
 * @route '/dashboard/bookkeeping/ap-ar'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/bookkeeping/ap-ar',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::store
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:87
 * @route '/dashboard/bookkeeping/ap-ar'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::store
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:87
 * @route '/dashboard/bookkeeping/ap-ar'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::pay
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:112
 * @route '/dashboard/bookkeeping/ap-ar/{entry}/pay'
 */
export const pay = (args: { entry: string | { id: string } } | [entry: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: pay.url(args, options),
    method: 'post',
})

pay.definition = {
    methods: ["post"],
    url: '/dashboard/bookkeeping/ap-ar/{entry}/pay',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::pay
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:112
 * @route '/dashboard/bookkeeping/ap-ar/{entry}/pay'
 */
pay.url = (args: { entry: string | { id: string } } | [entry: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { entry: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { entry: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    entry: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        entry: typeof args.entry === 'object'
                ? args.entry.id
                : args.entry,
                }

    return pay.definition.url
            .replace('{entry}', parsedArgs.entry.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::pay
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:112
 * @route '/dashboard/bookkeeping/ap-ar/{entry}/pay'
 */
pay.post = (args: { entry: string | { id: string } } | [entry: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: pay.url(args, options),
    method: 'post',
})
const apAr = {
    store: Object.assign(store, store),
pay: Object.assign(pay, pay),
}

export default apAr