import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\TeamManagementController::verify
 * @see app/Http/Controllers/Settings/TeamManagementController.php:151
 * @route '/internal/owner-pin/verify'
 */
export const verify = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verify.url(options),
    method: 'post',
})

verify.definition = {
    methods: ["post"],
    url: '/internal/owner-pin/verify',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::verify
 * @see app/Http/Controllers/Settings/TeamManagementController.php:151
 * @route '/internal/owner-pin/verify'
 */
verify.url = (options?: RouteQueryOptions) => {
    return verify.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::verify
 * @see app/Http/Controllers/Settings/TeamManagementController.php:151
 * @route '/internal/owner-pin/verify'
 */
verify.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verify.url(options),
    method: 'post',
})
const ownerPin = {
    verify: Object.assign(verify, verify),
}

export default ownerPin