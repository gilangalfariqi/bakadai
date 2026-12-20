import { queryParams, type RouteQueryOptions, type RouteDefinition, applyUrlDefaults } from './../../../../../wayfinder'
/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::index
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:22
 * @route '/dashboard/ai-geo'
 */
export const index = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})

index.definition = {
    methods: ["get","head"],
    url: '/dashboard/ai-geo',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::index
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:22
 * @route '/dashboard/ai-geo'
 */
index.url = (options?: RouteQueryOptions) => {
    return index.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::index
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:22
 * @route '/dashboard/ai-geo'
 */
index.get = (options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: index.url(options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::index
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:22
 * @route '/dashboard/ai-geo'
 */
index.head = (options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: index.url(options),
    method: 'head',
})

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::ocrPackingList
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:37
 * @route '/internal/ai/ocr-packing-list'
 */
export const ocrPackingList = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ocrPackingList.url(options),
    method: 'post',
})

ocrPackingList.definition = {
    methods: ["post"],
    url: '/internal/ai/ocr-packing-list',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::ocrPackingList
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:37
 * @route '/internal/ai/ocr-packing-list'
 */
ocrPackingList.url = (options?: RouteQueryOptions) => {
    return ocrPackingList.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::ocrPackingList
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:37
 * @route '/internal/ai/ocr-packing-list'
 */
ocrPackingList.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ocrPackingList.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::merchandisingCopilot
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:53
 * @route '/internal/ai/merchandising-copilot'
 */
export const merchandisingCopilot = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: merchandisingCopilot.url(options),
    method: 'post',
})

merchandisingCopilot.definition = {
    methods: ["post"],
    url: '/internal/ai/merchandising-copilot',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::merchandisingCopilot
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:53
 * @route '/internal/ai/merchandising-copilot'
 */
merchandisingCopilot.url = (options?: RouteQueryOptions) => {
    return merchandisingCopilot.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::merchandisingCopilot
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:53
 * @route '/internal/ai/merchandising-copilot'
 */
merchandisingCopilot.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: merchandisingCopilot.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::voiceOpnameParse
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:75
 * @route '/internal/ai/voice-opname-parse'
 */
export const voiceOpnameParse = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: voiceOpnameParse.url(options),
    method: 'post',
})

voiceOpnameParse.definition = {
    methods: ["post"],
    url: '/internal/ai/voice-opname-parse',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::voiceOpnameParse
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:75
 * @route '/internal/ai/voice-opname-parse'
 */
voiceOpnameParse.url = (options?: RouteQueryOptions) => {
    return voiceOpnameParse.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::voiceOpnameParse
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:75
 * @route '/internal/ai/voice-opname-parse'
 */
voiceOpnameParse.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: voiceOpnameParse.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::auditFitFeedback
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:88
 * @route '/internal/geo/audit-fit'
 */
export const auditFitFeedback = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: auditFitFeedback.url(options),
    method: 'post',
})

auditFitFeedback.definition = {
    methods: ["post"],
    url: '/internal/geo/audit-fit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::auditFitFeedback
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:88
 * @route '/internal/geo/audit-fit'
 */
auditFitFeedback.url = (options?: RouteQueryOptions) => {
    return auditFitFeedback.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::auditFitFeedback
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:88
 * @route '/internal/geo/audit-fit'
 */
auditFitFeedback.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: auditFitFeedback.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::publicPassport
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:103
 * @route '/passport/{code}'
 */
export const publicPassport = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: publicPassport.url(args, options),
    method: 'get',
})

publicPassport.definition = {
    methods: ["get","head"],
    url: '/passport/{code}',
} satisfies RouteDefinition<["get","head"]>

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::publicPassport
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:103
 * @route '/passport/{code}'
 */
publicPassport.url = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions) => {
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

    return publicPassport.definition.url
            .replace('{code}', parsedArgs.code.toString())
            .replace(/\/+$/, '') + queryParams(options)
}

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::publicPassport
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:103
 * @route '/passport/{code}'
 */
publicPassport.get = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'get'> => ({
    url: publicPassport.url(args, options),
    method: 'get',
})
/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::publicPassport
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:103
 * @route '/passport/{code}'
 */
publicPassport.head = (args: { code: string | number } | [code: string | number ] | string | number, options?: RouteQueryOptions): RouteDefinition<'head'> => ({
    url: publicPassport.url(args, options),
    method: 'head',
})
const AiAndGeoController = { index, ocrPackingList, merchandisingCopilot, voiceOpnameParse, auditFitFeedback, publicPassport }

export default AiAndGeoController