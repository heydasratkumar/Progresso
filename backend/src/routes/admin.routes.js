import { Router } from 'express'
import { makeUserAdmin, deleteUserAccount, getAllRegisteredUsers, getUserDetails, toggleUserSuspension } from '../controllers/user.controller.js'
import verifyJWT from '../middlewares/auth.middleware.js'
import verifyRole from '../middlewares/role.middleware.js'

const router = Router()

router.use(verifyRole("admin"))

router.route("/")
    .get(getAllRegisteredUsers)

router.route("/user/:userId")
    .get(getUserDetails)
    .patch(toggleUserSuspension)
    .delete(deleteUserAccount)
    .post(makeUserAdmin)

export default router