import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Production\CmtProductionController::store
 * @see app/Http/Controllers/Production/CmtProductionController.php:103
 * @route '/dashboard/production/rolls'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/production/rolls',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Production\CmtProductionController::store
 * @see app/Http/Controllers/Production/CmtProductionController.php:103
 * @route '/dashboard/production/rolls'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Production\CmtProductionController::store
 * @see app/Http/Controllers/Production/CmtProductionController.php:103
 * @route '/dashboard/production/rolls'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})
const rolls = {
    store: Object.assign(store, store),
}

export default rolls