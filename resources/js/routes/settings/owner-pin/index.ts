import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\TeamManagementController::update
 * @see app/Http/Controllers/Settings/TeamManagementController.php:124
 * @route '/dashboard/settings/owner-pin'
 */
export const update = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(options),
    method: 'post',
})

update.definition = {
    methods: ["post"],
    url: '/dashboard/settings/owner-pin',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::update
 * @see app/Http/Controllers/Settings/TeamManagementController.php:124
 * @route '/dashboard/settings/owner-pin'
 */
update.url = (options?: RouteQueryOptions) => {
    return update.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::update
 * @see app/Http/Controllers/Settings/TeamManagementController.php:124
 * @route '/dashboard/settings/owner-pin'
 */
update.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: update.url(options),
    method: 'post',
})
const ownerPin = {
    update: Object.assign(update, update),
}

export default ownerPin