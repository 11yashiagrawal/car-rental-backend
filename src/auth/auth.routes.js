import { Router } from "express";
import { upload } from "../utils/multer.js";
import { verifyJWT } from "./auth.middleware.js";
import { register, login, logout, refreshAccessToken, changeCurrentPassword, getCurrentUser } from "./auth.controllers.js";

const router = Router()

router.route('/register').post(upload.fields([{name: 'avatar', maxCount: 1 }, {name: 'drivingLicense', maxCount: 1}]), register)

router.route('/login').post(login)

router.route('/logout').post(verifyJWT, logout)

router.route('/refreshAccessTokens').post(refreshAccessToken)

router.route('/changePassword').post(verifyJWT, changeCurrentPassword)

router.route('/currentUser').get(verifyJWT, getCurrentUser)

export default router