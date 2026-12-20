import Api from './Api'
import DashboardController from './DashboardController'
import OnboardingController from './OnboardingController'
import Catalog from './Catalog'
import Inventory from './Inventory'
import Analytics from './Analytics'
import Bookkeeping from './Bookkeeping'
import Sales from './Sales'
import Wholesale from './Wholesale'
import Production from './Production'
import AiAndGeo from './AiAndGeo'
import Settings from './Settings'
import Auth from './Auth'
const Controllers = {
    Api: Object.assign(Api, Api),
DashboardController: Object.assign(DashboardController, DashboardController),
OnboardingController: Object.assign(OnboardingController, OnboardingController),
Catalog: Object.assign(Catalog, Catalog),
Inventory: Object.assign(Inventory, Inventory),
Analytics: Object.assign(Analytics, Analytics),
Bookkeeping: Object.assign(Bookkeeping, Bookkeeping),
Sales: Object.assign(Sales, Sales),
Wholesale: Object.assign(Wholesale, Wholesale),
Production: Object.assign(Production, Production),
AiAndGeo: Object.assign(AiAndGeo, AiAndGeo),
Settings: Object.assign(Settings, Settings),
Auth: Object.assign(Auth, Auth),
}

export default Controllers