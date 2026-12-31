import { Router } from "express";
import verifyJWT from "../middlewares/auth.middleware.js";
import { getCurrentUser, updatePassword, updateProfile, changeTheme, deleteAccount } from "../controllers/user.controller.js";
import upload from '../middlewares/multer.middleware.js'

const router = Router()
router.use(verifyJWT)

router.route("/me").get(getCurrentUser)
router.route("/u/update-profile").patch(upload.single("profileImage"), updateProfile)
router.route("/u/change-password").patch(updatePassword)
router.route("/u/change-theme").patch(changeTheme)
router.route("/d/profile").delete(deleteAccount)

export default router