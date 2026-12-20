import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::auditFit
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:88
 * @route '/internal/geo/audit-fit'
 */
export const auditFit = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: auditFit.url(options),
    method: 'post',
})

auditFit.definition = {
    methods: ["post"],
    url: '/internal/geo/audit-fit',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::auditFit
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:88
 * @route '/internal/geo/audit-fit'
 */
auditFit.url = (options?: RouteQueryOptions) => {
    return auditFit.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\AiAndGeo\AiAndGeoController::auditFit
 * @see app/Http/Controllers/AiAndGeo/AiAndGeoController.php:88
 * @route '/internal/geo/audit-fit'
 */
auditFit.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: auditFit.url(options),
    method: 'post',
})
const geo = {
    auditFit: Object.assign(auditFit, auditFit),
}

export default geo