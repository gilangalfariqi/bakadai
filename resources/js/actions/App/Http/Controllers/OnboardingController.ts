import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../../wayfinder'
/**
* @see \App\Http\Controllers\OnboardingController::show
 * @see app/Http/Controllers/OnboardingController.php:29
 * @route '/onboarding/store-profile'
 */
export const show = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})

show.definition = {
    methods: ["get","head"],
    url: '/onboarding/store-profile',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\OnboardingController::show
 * @see app/Http/Controllers/OnboardingController.php:29
 * @route '/onboarding/store-profile'
 */
show.url = (options?: RouteQueryOptions) => {
    return show.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OnboardingController::show
 * @see app/Http/Controllers/OnboardingController.php:29
 * @route '/onboarding/store-profile'
 */
show.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: show.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\OnboardingController::show
 * @see app/Http/Controllers/OnboardingController.php:29
 * @route '/onboarding/store-profile'
 */
show.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: show.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\OnboardingController::store
 * @see app/Http/Controllers/OnboardingController.php:48
 * @route '/onboarding/store-profile'
 */
export const store = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

store.definition = {
    methods: ["post"],
    url: '/onboarding/store-profile',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\OnboardingController::store
 * @see app/Http/Controllers/OnboardingController.php:48
 * @route '/onboarding/store-profile'
 */
store.url = (options?: RouteQueryOptions) => {
    return store.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OnboardingController::store
 * @see app/Http/Controllers/OnboardingController.php:48
 * @route '/onboarding/store-profile'
 */
store.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: store.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\OnboardingController::activateDemoSandbox
 * @see app/Http/Controllers/OnboardingController.php:118
 * @route '/onboarding/demo-sandbox'
 */
export const activateDemoSandbox = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: activateDemoSandbox.url(options),
    method: 'post',
})

activateDemoSandbox.definition = {
    methods: ["post"],
    url: '/onboarding/demo-sandbox',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\OnboardingController::activateDemoSandbox
 * @see app/Http/Controllers/OnboardingController.php:118
 * @route '/onboarding/demo-sandbox'
 */
activateDemoSandbox.url = (options?: RouteQueryOptions) => {
    return activateDemoSandbox.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OnboardingController::activateDemoSandbox
 * @see app/Http/Controllers/OnboardingController.php:118
 * @route '/onboarding/demo-sandbox'
 */
activateDemoSandbox.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: activateDemoSandbox.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\OnboardingController::importMarketplace
 * @see app/Http/Controllers/OnboardingController.php:136
 * @route '/onboarding/import-marketplace'
 */
export const importMarketplace = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: importMarketplace.url(options),
    method: 'post',
})

importMarketplace.definition = {
    methods: ["post"],
    url: '/onboarding/import-marketplace',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\OnboardingController::importMarketplace
 * @see app/Http/Controllers/OnboardingController.php:136
 * @route '/onboarding/import-marketplace'
 */
importMarketplace.url = (options?: RouteQueryOptions) => {
    return importMarketplace.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OnboardingController::importMarketplace
 * @see app/Http/Controllers/OnboardingController.php:136
 * @route '/onboarding/import-marketplace'
 */
importMarketplace.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: importMarketplace.url(options),
    method: 'post',
})
const OnboardingController = { show, store, activateDemoSandbox, importMarketplace }

export default OnboardingController