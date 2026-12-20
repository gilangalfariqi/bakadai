import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../wayfinder'
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::wholesaleCatalog
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:202
 * @route '/catalog/wholesale/{slug}'
 */
export const wholesaleCatalog = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: wholesaleCatalog.url(args, options),
    method: 'get',
})

wholesaleCatalog.definition = {
    methods: ["get","head"],
    url: '/catalog/wholesale/{slug}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::wholesaleCatalog
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:202
 * @route '/catalog/wholesale/{slug}'
 */
wholesaleCatalog.url = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return wholesaleCatalog.definition.url
            .replace('{slug}', parsedArgs.slug.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::wholesaleCatalog
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:202
 * @route '/catalog/wholesale/{slug}'
 */
wholesaleCatalog.get = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: wholesaleCatalog.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::wholesaleCatalog
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:202
 * @route '/catalog/wholesale/{slug}'
 */
wholesaleCatalog.head = (args: { slug: string | number } | [slug: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: wholesaleCatalog.url(args, options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::passport
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:103
 * @route '/passport/{code}'
 */
export const passport = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: passport.url(args, options),
    method: 'get',
})

passport.definition = {
    methods: ["get","head"],
    url: '/passport/{code}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::passport
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:103
 * @route '/passport/{code}'
 */
passport.url = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { code: args }
    }

    
    if (Array.isArray(args)) {
        args = {
                    code: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        code: args.code,
                }

    return passport.definition.url
            .replace('{code}', parsedArgs.code.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::passport
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:103
 * @route '/passport/{code}'
 */
passport.get = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: passport.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::passport
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:103
 * @route '/passport/{code}'
 */
passport.head = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: passport.url(args, options),
    method: 'head',
})
const publicMethod = {
    wholesaleCatalog: Object.assign(wholesaleCatalog, wholesaleCatalog),
passport: Object.assign(passport, passport),
}

export default publicMethod