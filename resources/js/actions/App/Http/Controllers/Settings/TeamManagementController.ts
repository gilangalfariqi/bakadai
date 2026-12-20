import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../wayfinder'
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
* @see \App\Http\Controllers\Settings\TeamManagementController::storeMember
 * @see app/Http/Controllers/Settings/TeamManagementController.php:59
 * @route '/dashboard/settings/team'
 */
export const storeMember = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeMember.url(options),
    method: 'post',
})

storeMember.definition = {
    methods: ["post"],
    url: '/dashboard/settings/team',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::storeMember
 * @see app/Http/Controllers/Settings/TeamManagementController.php:59
 * @route '/dashboard/settings/team'
 */
storeMember.url = (options?: RouteQueryOptions) => {
    return storeMember.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::storeMember
 * @see app/Http/Controllers/Settings/TeamManagementController.php:59
 * @route '/dashboard/settings/team'
 */
storeMember.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: storeMember.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::updateRole
 * @see app/Http/Controllers/Settings/TeamManagementController.php:93
 * @route '/dashboard/settings/team/{member}/role'
 */
export const updateRole = (args: { member: string | { id: string } } | [member: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateRole.url(args, options),
    method: 'post',
})

updateRole.definition = {
    methods: ["post"],
    url: '/dashboard/settings/team/{member}/role',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::updateRole
 * @see app/Http/Controllers/Settings/TeamManagementController.php:93
 * @route '/dashboard/settings/team/{member}/role'
 */
updateRole.url = (args: { member: string | { id: string } } | [member: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions) => {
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

    return updateRole.definition.url
            .replace('{member}', parsedArgs.member.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::updateRole
 * @see app/Http/Controllers/Settings/TeamManagementController.php:93
 * @route '/dashboard/settings/team/{member}/role'
 */
updateRole.post = (args: { member: string | { id: string } } | [member: string | { id: string } ] | string | { id: string }, options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateRole.url(args, options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::updateOwnerPin
 * @see app/Http/Controllers/Settings/TeamManagementController.php:124
 * @route '/dashboard/settings/owner-pin'
 */
export const updateOwnerPin = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateOwnerPin.url(options),
    method: 'post',
})

updateOwnerPin.definition = {
    methods: ["post"],
    url: '/dashboard/settings/owner-pin',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::updateOwnerPin
 * @see app/Http/Controllers/Settings/TeamManagementController.php:124
 * @route '/dashboard/settings/owner-pin'
 */
updateOwnerPin.url = (options?: RouteQueryOptions) => {
    return updateOwnerPin.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::updateOwnerPin
 * @see app/Http/Controllers/Settings/TeamManagementController.php:124
 * @route '/dashboard/settings/owner-pin'
 */
updateOwnerPin.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: updateOwnerPin.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::verifyOwnerPin
 * @see app/Http/Controllers/Settings/TeamManagementController.php:151
 * @route '/internal/owner-pin/verify'
 */
export const verifyOwnerPin = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verifyOwnerPin.url(options),
    method: 'post',
})

verifyOwnerPin.definition = {
    methods: ["post"],
    url: '/internal/owner-pin/verify',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::verifyOwnerPin
 * @see app/Http/Controllers/Settings/TeamManagementController.php:151
 * @route '/internal/owner-pin/verify'
 */
verifyOwnerPin.url = (options?: RouteQueryOptions) => {
    return verifyOwnerPin.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Settings\TeamManagementController::verifyOwnerPin
 * @see app/Http/Controllers/Settings/TeamManagementController.php:151
 * @route '/internal/owner-pin/verify'
 */
verifyOwnerPin.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: verifyOwnerPin.url(options),
    method: 'post',
})
const TeamManagementController = { index, storeMember, updateRole, updateOwnerPin, verifyOwnerPin }

export default TeamManagementController