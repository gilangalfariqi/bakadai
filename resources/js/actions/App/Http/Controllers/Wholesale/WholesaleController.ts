import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::kasbonPage
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:27
 * @route '/dashboard/wholesale/kasbon'
 */
export const kasbonPage = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: kasbonPage.url(options),
    method: 'get',
})

kasbonPage.definition = {
    methods: ["get","head"],
    url: '/dashboard/wholesale/kasbon',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::kasbonPage
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:27
 * @route '/dashboard/wholesale/kasbon'
 */
kasbonPage.url = (options?: RouteQueryOptions) => {
    return kasbonPage.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::kasbonPage
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:27
 * @route '/dashboard/wholesale/kasbon'
 */
kasbonPage.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: kasbonPage.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::kasbonPage
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:27
 * @route '/dashboard/wholesale/kasbon'
 */
kasbonPage.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: kasbonPage.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::payKasbon
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:54
 * @route '/dashboard/wholesale/kasbon/pay'
 */
export const payKasbon = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: payKasbon.url(options),
    method: 'post',
})

payKasbon.definition = {
    methods: ["post"],
    url: '/dashboard/wholesale/kasbon/pay',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::payKasbon
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:54
 * @route '/dashboard/wholesale/kasbon/pay'
 */
payKasbon.url = (options?: RouteQueryOptions) => {
    return payKasbon.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::payKasbon
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:54
 * @route '/dashboard/wholesale/kasbon/pay'
 */
payKasbon.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: payKasbon.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::cargoLabelsPage
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:78
 * @route '/dashboard/wholesale/cargo-labels'
 */
export const cargoLabelsPage = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: cargoLabelsPage.url(options),
    method: 'get',
})

cargoLabelsPage.definition = {
    methods: ["get","head"],
    url: '/dashboard/wholesale/cargo-labels',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::cargoLabelsPage
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:78
 * @route '/dashboard/wholesale/cargo-labels'
 */
cargoLabelsPage.url = (options?: RouteQueryOptions) => {
    return cargoLabelsPage.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::cargoLabelsPage
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:78
 * @route '/dashboard/wholesale/cargo-labels'
 */
cargoLabelsPage.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: cargoLabelsPage.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::cargoLabelsPage
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:78
 * @route '/dashboard/wholesale/cargo-labels'
 */
cargoLabelsPage.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: cargoLabelsPage.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::storeCargoDispatch
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:89
 * @route '/dashboard/wholesale/cargo-labels'
 */
export const storeCargoDispatch = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCargoDispatch.url(options),
    method: 'post',
})

storeCargoDispatch.definition = {
    methods: ["post"],
    url: '/dashboard/wholesale/cargo-labels',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::storeCargoDispatch
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:89
 * @route '/dashboard/wholesale/cargo-labels'
 */
storeCargoDispatch.url = (options?: RouteQueryOptions) => {
    return storeCargoDispatch.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::storeCargoDispatch
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:89
 * @route '/dashboard/wholesale/cargo-labels'
 */
storeCargoDispatch.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeCargoDispatch.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::runnerPage
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:125
 * @route '/dashboard/kiosk-runner'
 */
export const runnerPage = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: runnerPage.url(options),
    method: 'get',
})

runnerPage.definition = {
    methods: ["get","head"],
    url: '/dashboard/kiosk-runner',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::runnerPage
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:125
 * @route '/dashboard/kiosk-runner'
 */
runnerPage.url = (options?: RouteQueryOptions) => {
    return runnerPage.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::runnerPage
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:125
 * @route '/dashboard/kiosk-runner'
 */
runnerPage.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: runnerPage.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::runnerPage
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:125
 * @route '/dashboard/kiosk-runner'
 */
runnerPage.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: runnerPage.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::storeRunner
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:149
 * @route '/dashboard/kiosk-runner'
 */
export const storeRunner = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeRunner.url(options),
    method: 'post',
})

storeRunner.definition = {
    methods: ["post"],
    url: '/dashboard/kiosk-runner',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::storeRunner
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:149
 * @route '/dashboard/kiosk-runner'
 */
storeRunner.url = (options?: RouteQueryOptions) => {
    return storeRunner.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::storeRunner
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:149
 * @route '/dashboard/kiosk-runner'
 */
storeRunner.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeRunner.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::receiveRunner
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:175
 * @route '/dashboard/kiosk-runner/{restockRequest}/receive'
 */
export const receiveRunner = (args: { restockRequest: string | { id: string } } | [restockRequest: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: receiveRunner.url(args, options),
    method: 'post',
})

receiveRunner.definition = {
    methods: ["post"],
    url: '/dashboard/kiosk-runner/{restockRequest}/receive',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::receiveRunner
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:175
 * @route '/dashboard/kiosk-runner/{restockRequest}/receive'
 */
receiveRunner.url = (args: { restockRequest: string | { id: string } } | [restockRequest: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { restockRequest: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { restockRequest: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    restockRequest: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        restockRequest: typeof args.restockRequest === 'object'
                ? args.restockRequest.id
                : args.restockRequest,
                }

    return receiveRunner.definition.url
            .replace('{restockRequest}', parsedArgs.restockRequest.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::receiveRunner
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:175
 * @route '/dashboard/kiosk-runner/{restockRequest}/receive'
 */
receiveRunner.post = (args: { restockRequest: string | { id: string } } | [restockRequest: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: receiveRunner.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::privateCatalog
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:202
 * @route '/catalog/wholesale/{slug}'
 */
export const privateCatalog = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: privateCatalog.url(args, options),
    method: 'get',
})

privateCatalog.definition = {
    methods: ["get","head"],
    url: '/catalog/wholesale/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::privateCatalog
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:202
 * @route '/catalog/wholesale/{slug}'
 */
privateCatalog.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { slug: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    slug: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        slug: args.slug,
                }

    return privateCatalog.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::privateCatalog
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:202
 * @route '/catalog/wholesale/{slug}'
 */
privateCatalog.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: privateCatalog.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::privateCatalog
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:202
 * @route '/catalog/wholesale/{slug}'
 */
privateCatalog.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: privateCatalog.url(args, options),
    method: 'head',
})
const WholesaleController = { kasbonPage, payKasbon, cargoLabelsPage, storeCargoDispatch, runnerPage, storeRunner, receiveRunner, privateCatalog }

export default WholesaleController