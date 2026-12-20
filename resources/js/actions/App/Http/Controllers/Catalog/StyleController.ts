import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\Catalog\StyleController::index
 * @see app/Http/Controllers/Catalog/StyleController.php:27
 * @route '/dashboard/styles'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/styles',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Catalog\StyleController::index
 * @see app/Http/Controllers/Catalog/StyleController.php:27
 * @route '/dashboard/styles'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Catalog\StyleController::index
 * @see app/Http/Controllers/Catalog/StyleController.php:27
 * @route '/dashboard/styles'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Catalog\StyleController::index
 * @see app/Http/Controllers/Catalog/StyleController.php:27
 * @route '/dashboard/styles'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Catalog\StyleController::store
 * @see app/Http/Controllers/Catalog/StyleController.php:97
 * @route '/dashboard/styles'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/styles',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Catalog\StyleController::store
 * @see app/Http/Controllers/Catalog/StyleController.php:97
 * @route '/dashboard/styles'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Catalog\StyleController::store
 * @see app/Http/Controllers/Catalog/StyleController.php:97
 * @route '/dashboard/styles'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Catalog\StyleController::generateMatrix
 * @see app/Http/Controllers/Catalog/StyleController.php:119
 * @route '/dashboard/styles/{style}/matrix'
 */
export const generateMatrix = (args: { style: string | { id: string } } | [style: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: generateMatrix.url(args, options),
    method: 'post',
})

generateMatrix.definition = {
    methods: ["post"],
    url: '/dashboard/styles/{style}/matrix',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Catalog\StyleController::generateMatrix
 * @see app/Http/Controllers/Catalog/StyleController.php:119
 * @route '/dashboard/styles/{style}/matrix'
 */
generateMatrix.url = (args: { style: string | { id: string } } | [style: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { style: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { style: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    style: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        style: typeof args.style === 'object'
                ? args.style.id
                : args.style,
                }

    return generateMatrix.definition.url
            .replace('{style}', parsedArgs.style.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Catalog\StyleController::generateMatrix
 * @see app/Http/Controllers/Catalog/StyleController.php:119
 * @route '/dashboard/styles/{style}/matrix'
 */
generateMatrix.post = (args: { style: string | { id: string } } | [style: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: generateMatrix.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Catalog\StyleController::storeBundle
 * @see app/Http/Controllers/Catalog/StyleController.php:145
 * @route '/dashboard/bundles'
 */
export const storeBundle = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeBundle.url(options),
    method: 'post',
})

storeBundle.definition = {
    methods: ["post"],
    url: '/dashboard/bundles',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Catalog\StyleController::storeBundle
 * @see app/Http/Controllers/Catalog/StyleController.php:145
 * @route '/dashboard/bundles'
 */
storeBundle.url = (options?: RouteQueryOptions) => {
    return storeBundle.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Catalog\StyleController::storeBundle
 * @see app/Http/Controllers/Catalog/StyleController.php:145
 * @route '/dashboard/bundles'
 */
storeBundle.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeBundle.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Catalog\StyleController::lookup
 * @see app/Http/Controllers/Catalog/StyleController.php:179
 * @route '/internal/variants/lookup'
 */
export const lookup = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: lookup.url(options),
    method: 'get',
})

lookup.definition = {
    methods: ["get","head"],
    url: '/internal/variants/lookup',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Catalog\StyleController::lookup
 * @see app/Http/Controllers/Catalog/StyleController.php:179
 * @route '/internal/variants/lookup'
 */
lookup.url = (options?: RouteQueryOptions) => {
    return lookup.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Catalog\StyleController::lookup
 * @see app/Http/Controllers/Catalog/StyleController.php:179
 * @route '/internal/variants/lookup'
 */
lookup.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: lookup.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Catalog\StyleController::lookup
 * @see app/Http/Controllers/Catalog/StyleController.php:179
 * @route '/internal/variants/lookup'
 */
lookup.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: lookup.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Catalog\StyleController::barcodeSvg
 * @see app/Http/Controllers/Catalog/StyleController.php:221
 * @route '/internal/variants/{variant}/barcode.svg'
 */
export const barcodeSvg = (args: { variant: string | { id: string } } | [variant: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: barcodeSvg.url(args, options),
    method: 'get',
})

barcodeSvg.definition = {
    methods: ["get","head"],
    url: '/internal/variants/{variant}/barcode.svg',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Catalog\StyleController::barcodeSvg
 * @see app/Http/Controllers/Catalog/StyleController.php:221
 * @route '/internal/variants/{variant}/barcode.svg'
 */
barcodeSvg.url = (args: { variant: string | { id: string } } | [variant: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { variant: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { variant: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    variant: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        variant: typeof args.variant === 'object'
                ? args.variant.id
                : args.variant,
                }

    return barcodeSvg.definition.url
            .replace('{variant}', parsedArgs.variant.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Catalog\StyleController::barcodeSvg
 * @see app/Http/Controllers/Catalog/StyleController.php:221
 * @route '/internal/variants/{variant}/barcode.svg'
 */
barcodeSvg.get = (args: { variant: string | { id: string } } | [variant: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: barcodeSvg.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Catalog\StyleController::barcodeSvg
 * @see app/Http/Controllers/Catalog/StyleController.php:221
 * @route '/internal/variants/{variant}/barcode.svg'
 */
barcodeSvg.head = (args: { variant: string | { id: string } } | [variant: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: barcodeSvg.url(args, options),
    method: 'head',
})
const StyleController = { index, store, generateMatrix, storeBundle, lookup, barcodeSvg }

export default StyleController