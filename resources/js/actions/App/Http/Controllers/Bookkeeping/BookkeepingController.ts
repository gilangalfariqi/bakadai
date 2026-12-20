import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../wayfinder'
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
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::lockPeriod
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:186
 * @route '/dashboard/bookkeeping/period-locks'
 */
export const lockPeriod = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: lockPeriod.url(options),
    method: 'post',
})

lockPeriod.definition = {
    methods: ["post"],
    url: '/dashboard/bookkeeping/period-locks',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::lockPeriod
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:186
 * @route '/dashboard/bookkeeping/period-locks'
 */
lockPeriod.url = (options?: RouteQueryOptions) => {
    return lockPeriod.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::lockPeriod
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:186
 * @route '/dashboard/bookkeeping/period-locks'
 */
lockPeriod.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: lockPeriod.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::settlementsPage
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:208
 * @route '/dashboard/bookkeeping/settlements'
 */
export const settlementsPage = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: settlementsPage.url(options),
    method: 'get',
})

settlementsPage.definition = {
    methods: ["get","head"],
    url: '/dashboard/bookkeeping/settlements',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::settlementsPage
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:208
 * @route '/dashboard/bookkeeping/settlements'
 */
settlementsPage.url = (options?: RouteQueryOptions) => {
    return settlementsPage.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::settlementsPage
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:208
 * @route '/dashboard/bookkeeping/settlements'
 */
settlementsPage.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: settlementsPage.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::settlementsPage
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:208
 * @route '/dashboard/bookkeeping/settlements'
 */
settlementsPage.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: settlementsPage.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::storeSettlement
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:241
 * @route '/dashboard/bookkeeping/settlements'
 */
export const storeSettlement = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeSettlement.url(options),
    method: 'post',
})

storeSettlement.definition = {
    methods: ["post"],
    url: '/dashboard/bookkeeping/settlements',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::storeSettlement
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:241
 * @route '/dashboard/bookkeeping/settlements'
 */
storeSettlement.url = (options?: RouteQueryOptions) => {
    return storeSettlement.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::storeSettlement
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:241
 * @route '/dashboard/bookkeeping/settlements'
 */
storeSettlement.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeSettlement.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::exportPnlCsv
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:282
 * @route '/dashboard/bookkeeping/export/pnl.csv'
 */
export const exportPnlCsv = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportPnlCsv.url(options),
    method: 'get',
})

exportPnlCsv.definition = {
    methods: ["get","head"],
    url: '/dashboard/bookkeeping/export/pnl.csv',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::exportPnlCsv
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:282
 * @route '/dashboard/bookkeeping/export/pnl.csv'
 */
exportPnlCsv.url = (options?: RouteQueryOptions) => {
    return exportPnlCsv.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::exportPnlCsv
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:282
 * @route '/dashboard/bookkeeping/export/pnl.csv'
 */
exportPnlCsv.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: exportPnlCsv.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::exportPnlCsv
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:282
 * @route '/dashboard/bookkeeping/export/pnl.csv'
 */
exportPnlCsv.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: exportPnlCsv.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::storeApAr
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:87
 * @route '/dashboard/bookkeeping/ap-ar'
 */
export const storeApAr = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeApAr.url(options),
    method: 'post',
})

storeApAr.definition = {
    methods: ["post"],
    url: '/dashboard/bookkeeping/ap-ar',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::storeApAr
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:87
 * @route '/dashboard/bookkeeping/ap-ar'
 */
storeApAr.url = (options?: RouteQueryOptions) => {
    return storeApAr.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::storeApAr
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:87
 * @route '/dashboard/bookkeeping/ap-ar'
 */
storeApAr.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeApAr.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::payApAr
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:112
 * @route '/dashboard/bookkeeping/ap-ar/{entry}/pay'
 */
export const payApAr = (args: { entry: string | { id: string } } | [entry: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: payApAr.url(args, options),
    method: 'post',
})

payApAr.definition = {
    methods: ["post"],
    url: '/dashboard/bookkeeping/ap-ar/{entry}/pay',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::payApAr
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:112
 * @route '/dashboard/bookkeeping/ap-ar/{entry}/pay'
 */
payApAr.url = (args: { entry: string | { id: string } } | [entry: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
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

    return payApAr.definition.url
            .replace('{entry}', parsedArgs.entry.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Bookkeeping\BookkeepingController::payApAr
 * @see app/Http/Controllers/Bookkeeping/BookkeepingController.php:112
 * @route '/dashboard/bookkeeping/ap-ar/{entry}/pay'
 */
payApAr.post = (args: { entry: string | { id: string } } | [entry: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: payApAr.url(args, options),
    method: 'post',
})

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
const BookkeepingController = { index, quickEntry, lockPeriod, settlementsPage, storeSettlement, exportPnlCsv, storeApAr, payApAr, marginSimulator }

export default BookkeepingController