import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
import kasbonE03ff4 from './kasbon'
import customers1682b4 from './customers'
import packTiers from './pack-tiers'
import preOrders2613ed from './pre-orders'
import cargoLabels08c57f from './cargo-labels'
import runner826b3c from './runner'
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::kasbon
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:27
 * @route '/dashboard/wholesale/kasbon'
 */
export const kasbon = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: kasbon.url(options),
    method: 'get',
})

kasbon.definition = {
    methods: ["get","head"],
    url: '/dashboard/wholesale/kasbon',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::kasbon
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:27
 * @route '/dashboard/wholesale/kasbon'
 */
kasbon.url = (options?: RouteQueryOptions) => {
    return kasbon.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::kasbon
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:27
 * @route '/dashboard/wholesale/kasbon'
 */
kasbon.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: kasbon.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::kasbon
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:27
 * @route '/dashboard/wholesale/kasbon'
 */
kasbon.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: kasbon.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::customers
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:24
 * @route '/dashboard/wholesale/customers'
 */
export const customers = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: customers.url(options),
    method: 'get',
})

customers.definition = {
    methods: ["get","head"],
    url: '/dashboard/wholesale/customers',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::customers
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:24
 * @route '/dashboard/wholesale/customers'
 */
customers.url = (options?: RouteQueryOptions) => {
    return customers.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::customers
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:24
 * @route '/dashboard/wholesale/customers'
 */
customers.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: customers.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Wholesale\CustomerAndPackTierController::customers
 * @see app/Http/Controllers/Wholesale/CustomerAndPackTierController.php:24
 * @route '/dashboard/wholesale/customers'
 */
customers.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: customers.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::preOrders
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:25
 * @route '/dashboard/wholesale/pre-orders'
 */
export const preOrders = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: preOrders.url(options),
    method: 'get',
})

preOrders.definition = {
    methods: ["get","head"],
    url: '/dashboard/wholesale/pre-orders',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::preOrders
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:25
 * @route '/dashboard/wholesale/pre-orders'
 */
preOrders.url = (options?: RouteQueryOptions) => {
    return preOrders.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::preOrders
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:25
 * @route '/dashboard/wholesale/pre-orders'
 */
preOrders.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: preOrders.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Wholesale\PreOrderController::preOrders
 * @see app/Http/Controllers/Wholesale/PreOrderController.php:25
 * @route '/dashboard/wholesale/pre-orders'
 */
preOrders.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: preOrders.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::cargoLabels
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:78
 * @route '/dashboard/wholesale/cargo-labels'
 */
export const cargoLabels = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: cargoLabels.url(options),
    method: 'get',
})

cargoLabels.definition = {
    methods: ["get","head"],
    url: '/dashboard/wholesale/cargo-labels',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::cargoLabels
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:78
 * @route '/dashboard/wholesale/cargo-labels'
 */
cargoLabels.url = (options?: RouteQueryOptions) => {
    return cargoLabels.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::cargoLabels
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:78
 * @route '/dashboard/wholesale/cargo-labels'
 */
cargoLabels.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: cargoLabels.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::cargoLabels
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:78
 * @route '/dashboard/wholesale/cargo-labels'
 */
cargoLabels.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: cargoLabels.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::runner
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:125
 * @route '/dashboard/kiosk-runner'
 */
export const runner = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: runner.url(options),
    method: 'get',
})

runner.definition = {
    methods: ["get","head"],
    url: '/dashboard/kiosk-runner',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::runner
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:125
 * @route '/dashboard/kiosk-runner'
 */
runner.url = (options?: RouteQueryOptions) => {
    return runner.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::runner
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:125
 * @route '/dashboard/kiosk-runner'
 */
runner.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: runner.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::runner
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:125
 * @route '/dashboard/kiosk-runner'
 */
runner.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: runner.url(options),
    method: 'head',
})
const wholesale = {
    kasbon: Object.assign(kasbon, kasbonE03ff4),
customers: Object.assign(customers, customers1682b4),
packTiers: Object.assign(packTiers, packTiers),
preOrders: Object.assign(preOrders, preOrders2613ed),
cargoLabels: Object.assign(cargoLabels, cargoLabels08c57f),
runner: Object.assign(runner, runner826b3c),
}

export default wholesale