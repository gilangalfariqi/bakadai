import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
import orders from './orders'
import rolls from './rolls'
/**
* @see \App\Http\Controllers\Production\CmtProductionController::index
 * @see app/Http/Controllers/Production/CmtProductionController.php:26
 * @route '/dashboard/production'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/production',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Production\CmtProductionController::index
 * @see app/Http/Controllers/Production/CmtProductionController.php:26
 * @route '/dashboard/production'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Production\CmtProductionController::index
 * @see app/Http/Controllers/Production/CmtProductionController.php:26
 * @route '/dashboard/production'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Production\CmtProductionController::index
 * @see app/Http/Controllers/Production/CmtProductionController.php:26
 * @route '/dashboard/production'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})
const production = {
    index: Object.assign(index, index),
orders: Object.assign(orders, orders),
rolls: Object.assign(rolls, rolls),
}

export default production