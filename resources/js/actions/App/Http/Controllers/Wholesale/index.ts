import WholesaleController from './WholesaleController'
import CustomerAndPackTierController from './CustomerAndPackTierController'
import PreOrderController from './PreOrderController'
const Wholesale = {
    WholesaleController: Object.assign(WholesaleController, WholesaleController),
CustomerAndPackTierController: Object.assign(CustomerAndPackTierController, CustomerAndPackTierController),
PreOrderController: Object.assign(PreOrderController, PreOrderController),
}

export default Wholesale