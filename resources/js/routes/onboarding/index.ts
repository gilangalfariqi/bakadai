import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../wayfinder'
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
* @see \App\Http\Controllers\OnboardingController::demo
 * @see app/Http/Controllers/OnboardingController.php:118
 * @route '/onboarding/demo-sandbox'
 */
export const demo = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: demo.url(options),
    method: 'post',
})

demo.definition = {
    methods: ["post"],
    url: '/onboarding/demo-sandbox',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\OnboardingController::demo
 * @see app/Http/Controllers/OnboardingController.php:118
 * @route '/onboarding/demo-sandbox'
 */
demo.url = (options?: RouteQueryOptions) => {
    return demo.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OnboardingController::demo
 * @see app/Http/Controllers/OnboardingController.php:118
 * @route '/onboarding/demo-sandbox'
 */
demo.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: demo.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\OnboardingController::importMethod
 * @see app/Http/Controllers/OnboardingController.php:136
 * @route '/onboarding/import-marketplace'
 */
export const importMethod = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: importMethod.url(options),
    method: 'post',
})

importMethod.definition = {
    methods: ["post"],
    url: '/onboarding/import-marketplace',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\OnboardingController::importMethod
 * @see app/Http/Controllers/OnboardingController.php:136
 * @route '/onboarding/import-marketplace'
 */
importMethod.url = (options?: RouteQueryOptions) => {
    return importMethod.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\OnboardingController::importMethod
 * @see app/Http/Controllers/OnboardingController.php:136
 * @route '/onboarding/import-marketplace'
 */
importMethod.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: importMethod.url(options),
    method: 'post',
})
const onboarding = {
    show: Object.assign(show, show),
store: Object.assign(store, store),
demo: Object.assign(demo, demo),
import: Object.assign(importMethod, importMethod),
}

export default onboarding