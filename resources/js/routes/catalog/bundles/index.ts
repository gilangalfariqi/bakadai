import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Catalog\StyleController::store
 * @see app/Http/Controllers/Catalog/StyleController.php:145
 * @route '/dashboard/bundles'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/bundles',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Catalog\StyleController::store
 * @see app/Http/Controllers/Catalog/StyleController.php:145
 * @route '/dashboard/bundles'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Catalog\StyleController::store
 * @see app/Http/Controllers/Catalog/StyleController.php:145
 * @route '/dashboard/bundles'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})
const bundles = {
    store: Object.assign(store, store),
}

export default bundles