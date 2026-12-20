import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
import inOut329a47 from './in-out'
import returnsResi72eac4 from './returns-resi'
/**
* @see \App\Http\Controllers\Inventory\StockController::inOut
 * @see app/Http/Controllers/Inventory/StockController.php:26
 * @route '/dashboard/stock/in-out'
 */
export const inOut = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: inOut.url(options),
    method: 'get',
})

inOut.definition = {
    methods: ["get","head"],
    url: '/dashboard/stock/in-out',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Inventory\StockController::inOut
 * @see app/Http/Controllers/Inventory/StockController.php:26
 * @route '/dashboard/stock/in-out'
 */
inOut.url = (options?: RouteQueryOptions) => {
    return inOut.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Inventory\StockController::inOut
 * @see app/Http/Controllers/Inventory/StockController.php:26
 * @route '/dashboard/stock/in-out'
 */
inOut.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: inOut.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Inventory\StockController::inOut
 * @see app/Http/Controllers/Inventory/StockController.php:26
 * @route '/dashboard/stock/in-out'
 */
inOut.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: inOut.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Inventory\StockController::balances
 * @see app/Http/Controllers/Inventory/StockController.php:115
 * @route '/dashboard/stock/balances'
 */
export const balances = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: balances.url(options),
    method: 'get',
})

balances.definition = {
    methods: ["get","head"],
    url: '/dashboard/stock/balances',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Inventory\StockController::balances
 * @see app/Http/Controllers/Inventory/StockController.php:115
 * @route '/dashboard/stock/balances'
 */
balances.url = (options?: RouteQueryOptions) => {
    return balances.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Inventory\StockController::balances
 * @see app/Http/Controllers/Inventory/StockController.php:115
 * @route '/dashboard/stock/balances'
 */
balances.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: balances.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Inventory\StockController::balances
 * @see app/Http/Controllers/Inventory/StockController.php:115
 * @route '/dashboard/stock/balances'
 */
balances.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: balances.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Inventory\StockController::returnsResi
 * @see app/Http/Controllers/Inventory/StockController.php:183
 * @route '/dashboard/stock/returns-resi'
 */
export const returnsResi = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: returnsResi.url(options),
    method: 'get',
})

returnsResi.definition = {
    methods: ["get","head"],
    url: '/dashboard/stock/returns-resi',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Inventory\StockController::returnsResi
 * @see app/Http/Controllers/Inventory/StockController.php:183
 * @route '/dashboard/stock/returns-resi'
 */
returnsResi.url = (options?: RouteQueryOptions) => {
    return returnsResi.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Inventory\StockController::returnsResi
 * @see app/Http/Controllers/Inventory/StockController.php:183
 * @route '/dashboard/stock/returns-resi'
 */
returnsResi.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: returnsResi.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Inventory\StockController::returnsResi
 * @see app/Http/Controllers/Inventory/StockController.php:183
 * @route '/dashboard/stock/returns-resi'
 */
returnsResi.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: returnsResi.url(options),
    method: 'head',
})
const stock = {
    inOut: Object.assign(inOut, inOut329a47),
balances: Object.assign(balances, balances),
returnsResi: Object.assign(returnsResi, returnsResi72eac4),
}

export default stock