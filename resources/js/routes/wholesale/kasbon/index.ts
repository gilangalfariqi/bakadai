import { queryParams, type RouteQueryOptions, type RouteDefinition } from './../../../wayfinder'
/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::pay
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:54
 * @route '/dashboard/wholesale/kasbon/pay'
 */
export const pay = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: pay.url(options),
    method: 'post',
})

pay.definition = {
    methods: ["post"],
    url: '/dashboard/wholesale/kasbon/pay',
} satisfies RouteDefinition<["post"]>

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::pay
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:54
 * @route '/dashboard/wholesale/kasbon/pay'
 */
pay.url = (options?: RouteQueryOptions) => {
    return pay.definition.url + queryParams(options)
}

/**
* @see \App\Http\Controllers\Wholesale\WholesaleController::pay
 * @see app/Http/Controllers/Wholesale/WholesaleController.php:54
 * @route '/dashboard/wholesale/kasbon/pay'
 */
pay.post = (options?: RouteQueryOptions): RouteDefinition<'post'> => ({
    url: pay.url(options),
    method: 'post',
})
const kasbon = {
    pay: Object.assign(pay, pay),
}

export default kasbon