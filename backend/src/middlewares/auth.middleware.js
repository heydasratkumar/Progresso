import asyncHandler from "../utils/asyncHandler.utils.js";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.utils.js";
import jwt from 'jsonwebtoken'
import config from "../config/config.js";
import BLT from "../models/blackListedTokens.model.js";
import ApiResponse from "../utils/ApiResponse.utils.js";

const verifyJWT = asyncHandler(async (req, res, next) => {
    try {
        const token = req.cookies?.accessToken || req.header("Authorization")?.replace("Bearer ", "")

        if (!token) {
            throw new ApiError(401, "Unauthorized request")
        }

        const isBlackListedToken = await BLT.findOne({ accessToken: token });

        if (isBlackListedToken) {
            throw new ApiError(401, "Token has been revoked. Please login again.");
        }


        const decodedToken = jwt.verify(token, config.accessTokenSecret)

        const user = await User.findById(decodedToken._id);

        if (!user) {

            throw new ApiError(401, "Invalid Access Token")
        }

        if (user.isSuspended === true) {
            return res.status(403).json(
                new ApiResponse(403, {}, "Your account has been suspended. Please contact support.")
            )
        }

        req.user = user
        next()
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid access token")
    }
})

export default verifyJWT
