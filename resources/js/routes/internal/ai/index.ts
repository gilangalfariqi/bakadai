import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::ocr
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:37
 * @route '/internal/ai/ocr-packing-list'
 */
export const ocr = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ocr.url(options),
    method: 'post',
})

ocr.definition = {
    methods: ["post"],
    url: '/internal/ai/ocr-packing-list',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::ocr
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:37
 * @route '/internal/ai/ocr-packing-list'
 */
ocr.url = (options?: RouteQueryOptions) => {
    return ocr.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::ocr
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:37
 * @route '/internal/ai/ocr-packing-list'
 */
ocr.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: ocr.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::merch
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:53
 * @route '/internal/ai/merchandising-copilot'
 */
export const merch = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: merch.url(options),
    method: 'post',
})

merch.definition = {
    methods: ["post"],
    url: '/internal/ai/merchandising-copilot',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::merch
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:53
 * @route '/internal/ai/merchandising-copilot'
 */
merch.url = (options?: RouteQueryOptions) => {
    return merch.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::merch
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:53
 * @route '/internal/ai/merchandising-copilot'
 */
merch.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: merch.url(options),
    method: 'post',
})

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::voiceOpname
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:75
 * @route '/internal/ai/voice-opname-parse'
 */
export const voiceOpname = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: voiceOpname.url(options),
    method: 'post',
})

voiceOpname.definition = {
    methods: ["post"],
    url: '/internal/ai/voice-opname-parse',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::voiceOpname
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:75
 * @route '/internal/ai/voice-opname-parse'
 */
voiceOpname.url = (options?: RouteQueryOptions) => {
    return voiceOpname.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::voiceOpname
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:75
 * @route '/internal/ai/voice-opname-parse'
 */
voiceOpname.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: voiceOpname.url(options),
    method: 'post',
})
const ai = {
    ocr: Object.assign(ocr, ocr),
merch: Object.assign(merch, merch),
voiceOpname: Object.assign(voiceOpname, voiceOpname),
}

export default ai