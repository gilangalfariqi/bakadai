import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Inventory\StockController::inOutPage
 * @see app/Http/Controllers/Inventory/StockController.php:26
 * @route '/dashboard/stock/in-out'
 */
export const inOutPage = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: inOutPage.url(options),
    method: 'get',
})

inOutPage.definition = {
    methods: ["get","head"],
    url: '/dashboard/stock/in-out',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Inventory\StockController::inOutPage
 * @see app/Http/Controllers/Inventory/StockController.php:26
 * @route '/dashboard/stock/in-out'
 */
inOutPage.url = (options?: RouteQueryOptions) => {
    return inOutPage.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Inventory\StockController::inOutPage
 * @see app/Http/Controllers/Inventory/StockController.php:26
 * @route '/dashboard/stock/in-out'
 */
inOutPage.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: inOutPage.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Inventory\StockController::inOutPage
 * @see app/Http/Controllers/Inventory/StockController.php:26
 * @route '/dashboard/stock/in-out'
 */
inOutPage.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: inOutPage.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Inventory\StockController::recordMovement
 * @see app/Http/Controllers/Inventory/StockController.php:79
 * @route '/dashboard/stock/in-out'
 */
export const recordMovement = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: recordMovement.url(options),
    method: 'post',
})

recordMovement.definition = {
    methods: ["post"],
    url: '/dashboard/stock/in-out',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Inventory\StockController::recordMovement
 * @see app/Http/Controllers/Inventory/StockController.php:79
 * @route '/dashboard/stock/in-out'
 */
recordMovement.url = (options?: RouteQueryOptions) => {
    return recordMovement.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Inventory\StockController::recordMovement
 * @see app/Http/Controllers/Inventory/StockController.php:79
 * @route '/dashboard/stock/in-out'
 */
recordMovement.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: recordMovement.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Inventory\StockController::balancesPage
 * @see app/Http/Controllers/Inventory/StockController.php:115
 * @route '/dashboard/stock/balances'
 */
export const balancesPage = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: balancesPage.url(options),
    method: 'get',
})

balancesPage.definition = {
    methods: ["get","head"],
    url: '/dashboard/stock/balances',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Inventory\StockController::balancesPage
 * @see app/Http/Controllers/Inventory/StockController.php:115
 * @route '/dashboard/stock/balances'
 */
balancesPage.url = (options?: RouteQueryOptions) => {
    return balancesPage.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Inventory\StockController::balancesPage
 * @see app/Http/Controllers/Inventory/StockController.php:115
 * @route '/dashboard/stock/balances'
 */
balancesPage.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: balancesPage.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Inventory\StockController::balancesPage
 * @see app/Http/Controllers/Inventory/StockController.php:115
 * @route '/dashboard/stock/balances'
 */
balancesPage.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: balancesPage.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Inventory\StockController::returnsResiPage
 * @see app/Http/Controllers/Inventory/StockController.php:183
 * @route '/dashboard/stock/returns-resi'
 */
export const returnsResiPage = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: returnsResiPage.url(options),
    method: 'get',
})

returnsResiPage.definition = {
    methods: ["get","head"],
    url: '/dashboard/stock/returns-resi',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Inventory\StockController::returnsResiPage
 * @see app/Http/Controllers/Inventory/StockController.php:183
 * @route '/dashboard/stock/returns-resi'
 */
returnsResiPage.url = (options?: RouteQueryOptions) => {
    return returnsResiPage.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Inventory\StockController::returnsResiPage
 * @see app/Http/Controllers/Inventory/StockController.php:183
 * @route '/dashboard/stock/returns-resi'
 */
returnsResiPage.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: returnsResiPage.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Inventory\StockController::returnsResiPage
 * @see app/Http/Controllers/Inventory/StockController.php:183
 * @route '/dashboard/stock/returns-resi'
 */
returnsResiPage.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: returnsResiPage.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Inventory\StockController::storeReturnEvidence
 * @see app/Http/Controllers/Inventory/StockController.php:209
 * @route '/dashboard/stock/returns-resi'
 */
export const storeReturnEvidence = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeReturnEvidence.url(options),
    method: 'post',
})

storeReturnEvidence.definition = {
    methods: ["post"],
    url: '/dashboard/stock/returns-resi',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Inventory\StockController::storeReturnEvidence
 * @see app/Http/Controllers/Inventory/StockController.php:209
 * @route '/dashboard/stock/returns-resi'
 */
storeReturnEvidence.url = (options?: RouteQueryOptions) => {
    return storeReturnEvidence.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Inventory\StockController::storeReturnEvidence
 * @see app/Http/Controllers/Inventory/StockController.php:209
 * @route '/dashboard/stock/returns-resi'
 */
storeReturnEvidence.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeReturnEvidence.url(options),
    method: 'post',
})
const StockController = { inOutPage, recordMovement, balancesPage, returnsResiPage, storeReturnEvidence }

export default StockController