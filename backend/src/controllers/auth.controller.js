import ApiError from '../utils/ApiError.utils.js'
import ApiResponse from '../utils/ApiResponse.utils.js'
import asyncHandler from '../utils/asyncHandler.utils.js'
import User from '../models/user.model.js'
import jwt from 'jsonwebtoken'
import config from '../config/config.js'
import BLT from '../models/blackListedTokens.model.js'

const generateAccessTokenAndRefreshToken = async (userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken
        await user.save({ validateBeforeSave: false })

        return { accessToken, refreshToken }

    } catch (error) {
        throw new ApiError(500, "Something went wrong while generating your tokens. ERROR:: ", error)
    }
}

const cookieOptions = {
    httpOnly: true,
    secure: true
}

const register = asyncHandler(async (req, res) => {
    const { username, email, fullName, password, bio } = req.body;
    const fieldsToCreate = {};


    if ([username, email, fullName, password].some((fields) => !fields || !fields.trim())) {
        throw new ApiError(400, "All fields are required")
    }

    if (username.length > 30) {
        throw new ApiError(400, "Username must not exceed 30 characters")
    }

    let usernameRegex = /^[a-zA-Z0-9_]{1,30}$/;
    let emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!usernameRegex.test(username)) {
        throw new ApiError(400, "Username must contain only letters, numbers, and underscores.")
    }

    const isUserAlreadyExist = await User.findOne({
        $or: [{ username }, { email }]
    });

    if (isUserAlreadyExist) {
        if (isUserAlreadyExist.username) {
            throw new ApiError(409, "User with this username already exist")
        } else {
            throw new ApiError(409, "User with this email already exist")
        }
    }

    if (!emailRegex.test(email)) {
        throw new ApiError(400, "Please enter a valid email address.")
    }

    if (password.length < 6) {
        throw new ApiError(400, "Password must be at least 6 characters long.")
    }

    if (bio?.length > 150) {
        throw new ApiError(400, "Bio must not exceed 150 character")
    }

    fieldsToCreate.username = username.trim();
    fieldsToCreate.email = email.trim();
    fieldsToCreate.fullName = fullName.trim();
    fieldsToCreate.password = password.trim();
    if (bio?.trim()) fieldsToCreate.bio = bio.trim();

    const user = await User.create(fieldsToCreate);

    return res.status(201).json(
        new ApiResponse(201, user, "User registered successfully")
    )

});

const login = asyncHandler(async (req, res) => {
    const { identifier, password } = req.body

    if (!identifier?.trim()) {
        throw new ApiError(400, "Invalid email or password")
    }

    if (!password?.trim()) {
        throw new ApiError(400, "Invalid password")
    }

    if (password.length < 6) {
        throw new ApiError(400, "Password must be at least 6 characters long")
    };

    const isUserExist = await User.findOne({
        $or: [{ username: identifier }, { email: identifier }]
    });

    if (!isUserExist) {
        throw new ApiError(404, 'User not found')
    }

    if(isUserExist.isSuspended === true){
        throw new ApiError(403,"You are suspended. please contact support")
    }


    const isPasswordValid = await isUserExist.isPasswordCorrect(password.trim())

    if (!isPasswordValid) {
        throw new ApiError(400, "Invalid credentials")
    }

    const { accessToken, refreshToken } = await generateAccessTokenAndRefreshToken(isUserExist._id)

    const user = await User.findById(isUserExist._id);

    return res
        .status(200)
        .cookie("accessToken", accessToken, cookieOptions)
        .cookie("refreshToken", refreshToken, cookieOptions)
        .json(
            new ApiResponse(200, user, "User logged in successfully")
        )
});

const logout = asyncHandler(async (req, res) => {
    const { accessToken, refreshToken } = req.cookies;

    if (!accessToken?.trim()) {
        throw new ApiError(400, "Access Token is missing")
    }
    if (!refreshToken?.trim()) {
        throw new ApiError(400, "Refresh Token is missing")
    }

    const user = await User.findById(req.user._id);

    if (user.refreshToken?.toString() !== refreshToken.toString()) {
        throw new ApiError(401, "Invalid refresh token.");
    }

    await BLT.create({
        refreshTokenId: refreshToken,
        accessTokenId: accessToken,
        userId: req.user._id
    });

    user.refreshToken = null
    await user.save();


    return res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json(
            new ApiResponse(200, {}, "User logged out successfully")
        )

});

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies?.refreshToken || req.header("Authorization")?.replace("Bearer ", "")

    if (!incomingRefreshToken) {
        throw new ApiError(401, "Refresh token is missing!")
    }

    try {
        const decodedToken = jwt.verify(incomingRefreshToken, config.refreshTokenSecret);

        const userDoc = await User.findById(decodedToken._id);

        if (!userDoc) {
            throw new ApiError(401, "Invalid refresh token!")
        }

        if (userDoc.refreshToken.toString() !== incomingRefreshToken.toString()) {
            throw new ApiError(401, "Invalid refresh token. Please try again.");
        }

        const { accessToken, refreshToken } = await generateAccessTokenAndRefreshToken(userDoc._id)

        const user = await User.findById(userDoc._id);

        return res
            .status(200)
            .cookie("accessToken", accessToken, cookieOptions)
            .cookie("refreshToken", refreshToken, cookieOptions)
            .json(
                new ApiResponse(200, user, "Access and refresh token refreshed successfully")
            )


    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid refresh token")
    }
});




export {
    register,
    login,
    logout,
    refreshAccessToken
}