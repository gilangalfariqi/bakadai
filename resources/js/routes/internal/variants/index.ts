import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../wayfinder'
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
* @see \App\Http\Controllers\Catalog\StyleController::barcode
 * @see app/Http/Controllers/Catalog/StyleController.php:221
 * @route '/internal/variants/{variant}/barcode.svg'
 */
export const barcode = (args: { variant: string | { id: string } } | [variant: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: barcode.url(args, options),
    method: 'get',
})

barcode.definition = {
    methods: ["get","head"],
    url: '/internal/variants/{variant}/barcode.svg',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Catalog\StyleController::barcode
 * @see app/Http/Controllers/Catalog/StyleController.php:221
 * @route '/internal/variants/{variant}/barcode.svg'
 */
barcode.url = (args: { variant: string | { id: string } } | [variant: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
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

    return barcode.definition.url
            .replace('{variant}', parsedArgs.variant.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Catalog\StyleController::barcode
 * @see app/Http/Controllers/Catalog/StyleController.php:221
 * @route '/internal/variants/{variant}/barcode.svg'
 */
barcode.get = (args: { variant: string | { id: string } } | [variant: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: barcode.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Catalog\StyleController::barcode
 * @see app/Http/Controllers/Catalog/StyleController.php:221
 * @route '/internal/variants/{variant}/barcode.svg'
 */
barcode.head = (args: { variant: string | { id: string } } | [variant: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: barcode.url(args, options),
    method: 'head',
})
const variants = {
    lookup: Object.assign(lookup, lookup),
barcode: Object.assign(barcode, barcode),
}

export default variants