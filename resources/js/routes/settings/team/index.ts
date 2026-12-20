import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Settings\TeamManagementController::index
 * @see app/Http/Controllers/Settings/TeamManagementController.php:22
 * @route '/dashboard/settings/team'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/settings/team',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::index
 * @see app/Http/Controllers/Settings/TeamManagementController.php:22
 * @route '/dashboard/settings/team'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::index
 * @see app/Http/Controllers/Settings/TeamManagementController.php:22
 * @route '/dashboard/settings/team'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\Settings\TeamManagementController::index
 * @see app/Http/Controllers/Settings/TeamManagementController.php:22
 * @route '/dashboard/settings/team'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::store
 * @see app/Http/Controllers/Settings/TeamManagementController.php:59
 * @route '/dashboard/settings/team'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/dashboard/settings/team',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::store
 * @see app/Http/Controllers/Settings/TeamManagementController.php:59
 * @route '/dashboard/settings/team'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::store
 * @see app/Http/Controllers/Settings/TeamManagementController.php:59
 * @route '/dashboard/settings/team'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::role
 * @see app/Http/Controllers/Settings/TeamManagementController.php:93
 * @route '/dashboard/settings/team/{member}/role'
 */
export const role = (args: { member: string | { id: string } } | [member: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: role.url(args, options),
    method: 'post',
})

role.definition = {
    methods: ["post"],
    url: '/dashboard/settings/team/{member}/role',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::role
 * @see app/Http/Controllers/Settings/TeamManagementController.php:93
 * @route '/dashboard/settings/team/{member}/role'
 */
role.url = (args: { member: string | { id: string } } | [member: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
    if (typeof args === 'string' || typeof args === 'number') {
        args = { member: args }
    }

            if (typeof args === 'object' && !Array.isArray(args) && 'id' in args) {
            args = { member: args.id }
        }
    
    if (Array.isArray(args)) {
        args = {
                    member: args[0],
                }
    }

    args = applyUrlDefaults(args)

    const parsedArgs = {
                        member: typeof args.member === 'object'
                ? args.member.id
                : args.member,
                }

    return role.definition.url
            .replace('{member}', parsedArgs.member.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::role
 * @see app/Http/Controllers/Settings/TeamManagementController.php:93
 * @route '/dashboard/settings/team/{member}/role'
 */
role.post = (args: { member: string | { id: string } } | [member: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: role.url(args, options),
    method: 'post',
})
const team = {
    index: Object.assign(index, index),
store: Object.assign(store, store),
role: Object.assign(role, role),
}

export default team