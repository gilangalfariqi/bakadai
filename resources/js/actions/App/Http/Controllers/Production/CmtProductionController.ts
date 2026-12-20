import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../wayfinder'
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

/**
* @see \App\Http\Controllers\Production\CmtProductionController::storeOrder
 * @see app/Http/Controllers/Production/CmtProductionController.php:73
 * @route '/dashboard/production/orders'
 */
export const storeOrder = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeOrder.url(options),
    method: 'post',
})

storeOrder.definition = {
    methods: ["post"],
    url: '/dashboard/production/orders',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Production\CmtProductionController::storeOrder
 * @see app/Http/Controllers/Production/CmtProductionController.php:73
 * @route '/dashboard/production/orders'
 */
storeOrder.url = (options?: RouteQueryOptions) => {
    return storeOrder.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Production\CmtProductionController::storeOrder
 * @see app/Http/Controllers/Production/CmtProductionController.php:73
 * @route '/dashboard/production/orders'
 */
storeOrder.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeOrder.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Production\CmtProductionController::storeRoll
 * @see app/Http/Controllers/Production/CmtProductionController.php:103
 * @route '/dashboard/production/rolls'
 */
export const storeRoll = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeRoll.url(options),
    method: 'post',
})

storeRoll.definition = {
    methods: ["post"],
    url: '/dashboard/production/rolls',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Production\CmtProductionController::storeRoll
 * @see app/Http/Controllers/Production/CmtProductionController.php:103
 * @route '/dashboard/production/rolls'
 */
storeRoll.url = (options?: RouteQueryOptions) => {
    return storeRoll.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Production\CmtProductionController::storeRoll
 * @see app/Http/Controllers/Production/CmtProductionController.php:103
 * @route '/dashboard/production/rolls'
 */
storeRoll.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeRoll.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Production\CmtProductionController::issueRolls
 * @see app/Http/Controllers/Production/CmtProductionController.php:145
 * @route '/dashboard/production/orders/{productionOrder}/issue-rolls'
 */
export const issueRolls = (args: { productionOrder: string | { id: string } } | [productionOrder: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: issueRolls.url(args, options),
    method: 'post',
})

issueRolls.definition = {
    methods: ["post"],
    url: '/dashboard/production/orders/{productionOrder}/issue-rolls',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Production\CmtProductionController::issueRolls
 * @see app/Http/Controllers/Production/CmtProductionController.php:145
 * @route '/dashboard/production/orders/{productionOrder}/issue-rolls'
 */
issueRolls.url = (args: { productionOrder: string | { id: string } } | [productionOrder: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { productionOrder: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { productionOrder: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    productionOrder: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        productionOrder: typeof args.productionOrder === 'object'
                ? args.productionOrder.id
                : args.productionOrder,
                }

    return issueRolls.definition.url
            .replace('{productionOrder}', parsedArgs.productionOrder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Production\CmtProductionController::issueRolls
 * @see app/Http/Controllers/Production/CmtProductionController.php:145
 * @route '/dashboard/production/orders/{productionOrder}/issue-rolls'
 */
issueRolls.post = (args: { productionOrder: string | { id: string } } | [productionOrder: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: issueRolls.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Production\CmtProductionController::recordCutting
 * @see app/Http/Controllers/Production/CmtProductionController.php:161
 * @route '/dashboard/production/orders/{productionOrder}/record-cutting'
 */
export const recordCutting = (args: { productionOrder: string | { id: string } } | [productionOrder: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: recordCutting.url(args, options),
    method: 'post',
})

recordCutting.definition = {
    methods: ["post"],
    url: '/dashboard/production/orders/{productionOrder}/record-cutting',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Production\CmtProductionController::recordCutting
 * @see app/Http/Controllers/Production/CmtProductionController.php:161
 * @route '/dashboard/production/orders/{productionOrder}/record-cutting'
 */
recordCutting.url = (args: { productionOrder: string | { id: string } } | [productionOrder: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { productionOrder: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { productionOrder: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    productionOrder: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        productionOrder: typeof args.productionOrder === 'object'
                ? args.productionOrder.id
                : args.productionOrder,
                }

    return recordCutting.definition.url
            .replace('{productionOrder}', parsedArgs.productionOrder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Production\CmtProductionController::recordCutting
 * @see app/Http/Controllers/Production/CmtProductionController.php:161
 * @route '/dashboard/production/orders/{productionOrder}/record-cutting'
 */
recordCutting.post = (args: { productionOrder: string | { id: string } } | [productionOrder: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: recordCutting.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Production\CmtProductionController::completeQc
 * @see app/Http/Controllers/Production/CmtProductionController.php:173
 * @route '/dashboard/production/orders/{productionOrder}/complete-qc'
 */
export const completeQc = (args: { productionOrder: string | { id: string } } | [productionOrder: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: completeQc.url(args, options),
    method: 'post',
})

completeQc.definition = {
    methods: ["post"],
    url: '/dashboard/production/orders/{productionOrder}/complete-qc',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Production\CmtProductionController::completeQc
 * @see app/Http/Controllers/Production/CmtProductionController.php:173
 * @route '/dashboard/production/orders/{productionOrder}/complete-qc'
 */
completeQc.url = (args: { productionOrder: string | { id: string } } | [productionOrder: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { productionOrder: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { productionOrder: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    productionOrder: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        productionOrder: typeof args.productionOrder === 'object'
                ? args.productionOrder.id
                : args.productionOrder,
                }

    return completeQc.definition.url
            .replace('{productionOrder}', parsedArgs.productionOrder.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Production\CmtProductionController::completeQc
 * @see app/Http/Controllers/Production/CmtProductionController.php:173
 * @route '/dashboard/production/orders/{productionOrder}/complete-qc'
 */
completeQc.post = (args: { productionOrder: string | { id: string } } | [productionOrder: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: completeQc.url(args, options),
    method: 'post',
})
const CmtProductionController = { index, storeOrder, storeRoll, issueRolls, recordCutting, completeQc }

export default CmtProductionController