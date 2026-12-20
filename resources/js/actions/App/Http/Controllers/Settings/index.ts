import TeamManagementController from './TeamManagementController'
import ProfileController from './ProfileController'
import PasswordController from './PasswordController'
const Settings = {
    TeamManagementController: Object.assign(TeamManagementController, TeamManagementController),
ProfileController: Object.assign(ProfileController, ProfileController),
PasswordController: Object.assign(PasswordController, PasswordController),
}

export default Settings