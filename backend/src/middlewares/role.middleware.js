
import asyncHandler from "../utils/asyncHandler.utils.js";
import User from "../models/user.model.js";
import ApiError from "../utils/ApiError.utils.js";
import jwt from "jsonwebtoken";
import config from "../config/config.js";
import BLT from "../models/blackListedTokens.model.js";

const verifyRole = (role) => {
    return asyncHandler(async (req, res, next) => {

        const token =
            req.cookies?.accessToken ||
            req.header("Authorization")?.replace("Bearer ", "");

        if (!token) {
            throw new ApiError(401, "Unauthorized request");
        }

        const isBlackListedToken = await BLT.findOne({
            accessTokenId: token
        });

        if (isBlackListedToken) {
            throw new ApiError(
                401,
                "Token has been revoked. Please login again."
            );
        }

        const decodedToken = jwt.verify(
            token,
            config.accessTokenSecret
        );

        const user = await User.findById(decodedToken._id);

        if (!user) {
            throw new ApiError(401, "Invalid access token");
        }



        if (user.role !== role) {
            throw new ApiError(
                403,
                "You are not authorized for this request!"
            );
        }

        if (user.isSuspended) {
            throw new ApiError(
                403,
                "Your account has been suspended. Please contact support."
            );
        }

        next();
    });
};

export default verifyRole;
