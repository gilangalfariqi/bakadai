import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../wayfinder'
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
* @see \App\Http\Controllers\Catalog\StyleController::matrix
 * @see app/Http/Controllers/Catalog/StyleController.php:119
 * @route '/dashboard/styles/{style}/matrix'
 */
export const matrix = (args: { style: string | { id: string } } | [style: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: matrix.url(args, options),
    method: 'post',
})

matrix.definition = {
    methods: ["post"],
    url: '/dashboard/styles/{style}/matrix',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Catalog\StyleController::matrix
 * @see app/Http/Controllers/Catalog/StyleController.php:119
 * @route '/dashboard/styles/{style}/matrix'
 */
matrix.url = (args: { style: string | { id: string } } | [style: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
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

    return matrix.definition.url
            .replace('{style}', parsedArgs.style.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Catalog\StyleController::matrix
 * @see app/Http/Controllers/Catalog/StyleController.php:119
 * @route '/dashboard/styles/{style}/matrix'
 */
matrix.post = (args: { style: string | { id: string } } | [style: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: matrix.url(args, options),
    method: 'post',
})
const styles = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
matrix: Object.assign(matrix, matrix),
}

export default styles