import ApiError from '../utils/ApiError.utils.js'
import ApiResponse from '../utils/ApiResponse.utils.js'
import asyncHandler from '../utils/asyncHandler.utils.js'
import User from '../models/user.model.js'
import { v2 as cloudinary } from 'cloudinary'
import Todo from '../models/todo.model.js'
import uploadOnCloudinary from '../utils/cloudinary.utils.js'
import mongoose from 'mongoose'

const usernameRegex = /^[a-zA-Z0-9_]{1,30}$/;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const cookieOptions = {
    httpOnly: true,
    secure: true
}

const getCurrentUser = asyncHandler(async (req, res) => {
    const user = await User.findById(req.user._id);

    if(!user){
        throw new ApiError(404,"User not found!")
    }

    return res.status(200).json(
        new ApiResponse(200, user, "Current user fetched successfully")
    )
});

const updateProfile = asyncHandler(async (req, res) => {
    const { fullName, username, email, bio } = req.body
    const fieldsToUpdate = {};

    if (fullName?.trim()) fieldsToUpdate.fullName = fullName

    if (username?.trim()) {
        if (!usernameRegex.test(username)) {
            throw new ApiError(400, "Username must contain only letters, numbers, and underscores.")
        }

        if (username.length > 30) {
            throw new ApiError(400, "Username cannot exceed 30 characters")
        }

        const isUsernameAlreadyTaken = await User.findOne({ username, _id: { $ne: req.user._id } });

        if (isUsernameAlreadyTaken) {
            throw new ApiError(409, "Username is already taken")
        }

        fieldsToUpdate.username = username
    };

    if (email?.trim()) {

        if (!emailRegex.test(email)) {
            throw new ApiError(400, "Please enter a valid email address.")
        }

        const isEmailAlreadyRegistered = await User.findOne({ email, _id: { $ne: req.user._id } })

        if (isEmailAlreadyRegistered) {
            throw new ApiError(409, "Email is already registered")
        }

        fieldsToUpdate.email = email
    }

    if (bio?.trim()) {
        if (bio.length > 150) {
            throw new ApiError(400, "Bio must not exceed 150 character")
        }

        fieldsToUpdate.bio = bio
    }

    const profileImageLocalPath = req.file?.path;
    let profileImageCloudinary;

    if (profileImageLocalPath) {
        profileImageCloudinary = await uploadOnCloudinary(profileImageLocalPath)

        if (!profileImageCloudinary) {
            throw new ApiError(500, "Something went wrong while uploading your image")
        }

        const user = await User.findById(req.user._id)

        if (user?.profileImage?.publicId) {
            await cloudinary.uploader.destroy(user?.profileImage?.publicId)
        }

        fieldsToUpdate.profileImage = {
            url: profileImageCloudinary?.secure_url,
            publicId: profileImageCloudinary?.public_id
        }
    }

    if (Object.keys(fieldsToUpdate).length === 0) {
        throw new ApiError(400, "At least 1 field is required")
    }



    const user = await User.findByIdAndUpdate(req.user._id, {
        $set: fieldsToUpdate
    }, {
        returnDocument: "after"
    })

    return res.status(200).json(
        new ApiResponse(200, user, "Profile updated successfully")
    )
});

const updatePassword = asyncHandler(async (req, res) => {
    const { oldPassword, newPassword, confirmPassword } = req.body

    if ([oldPassword, newPassword, confirmPassword].some((fields) => !fields || !fields.trim() || fields.length < 6)) {
        throw new ApiError(400, "All fields are required and each password field must be at least 6 characters long.")
    }

    if (newPassword.trim() !== confirmPassword.trim()) {
        throw new ApiError(400, "New password and confirm password are not same")
    }

    const user = await User.findById(req.user._id);

    const isPasswordValid = await user.isPasswordCorrect(oldPassword);

    if (!isPasswordValid) {
        throw new ApiError(400, "Invalid current password")
    }

    user.password = confirmPassword
    await user.save()

    await User.findByIdAndUpdate(req.user._id, {
        $unset: {
            refreshToken: 1
        }
    }, {
        returnDocument: "after"
    })

    return res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json(
            new ApiResponse(200, {}, "Password has been changed successfully")
        )


})

const changeTheme = asyncHandler(async (req, res) => {
    const { theme } = req.body

    if (!theme) {
        throw new ApiError(400, 'Theme is missing')
    }

    const user = await User.findByIdAndUpdate(req.user._id, {
        $set: {
            preferences: {
                theme
            }
        }
    }, {
        returnDocument: "after"
    })

    return res.status(200).json(
        new ApiResponse(200, user, "Theme updated successfully")
    )
});

const deleteAccount = asyncHandler(async (req, res) => {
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

    await Todo.deleteMany({ userId: req.user._id })


    await User.findByIdAndDelete(req.user._id);

    return res
        .status(200)
        .clearCookie("accessToken", cookieOptions)
        .clearCookie("refreshToken", cookieOptions)
        .json(
            new ApiResponse(200, {}, "Your account has been deleted sucessfully")
        )
})

// Admin Controllers

const makeUserAdmin = asyncHandler(async (req, res) => {
    const { userId } = req.params

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
        throw new ApiError(400, "Invalid UserId")
    }

    const user = await User.findById(userId);

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    if (user.role === "admin") {
        res.status(200).json(
            new ApiResponse(200, user, "User is already admin")
        )
    };

    user.role = "admin";
    await user.save();

    return res.status(200).json(
        new ApiResponse(200, user, "User is admin now")
    )
})

const getAllRegisteredUsers = asyncHandler(async (req, res) => {
    const users = await User.find({
        _id: { $ne: req.user._id }
    });

    return res.status(200).json(
        new ApiResponse(200, users, "All users fetched successfully")
    )
});

const getUserDetails = asyncHandler(async (req, res) => {
    const { userId } = req.params

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
        throw new ApiError(400, 'Invalid userId')
    }

    const user = await User.findById(userId);

    if (!user) {
        throw new ApiError(404, "User not found")
    }

    return res.status(200).json(
        new ApiResponse(200, user, "User details fetched successfully")
    )
});

const toggleUserSuspension = asyncHandler(async (req, res) => {
    const { userId } = req.params

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
        throw new ApiError(400, 'Invalid userId')
    }

    const userDoc = await User.findById(userId);

    if (!userDoc) {
        throw new ApiError(404, "User not found")
    }

    userDoc.isSuspended = !userDoc.isSuspended
    await userDoc.save();

    const user = await User.findById(userId);

    return res.status(200).json(
        new ApiResponse(200, user, "User suspension toggled successfully")
    )
});

const deleteUserAccount = asyncHandler(async (req, res) => {
    const { userId } = req.params

    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
        throw new ApiError(400, 'Invalid userId')
    }

    const userDoc = await User.findByIdAndDelete(userId);

    if (!userDoc) {
        throw new ApiError(404, "User not found")
    }

    return res.status(200).json(
        new ApiResponse(200, userDoc, "User has been deleted successfully")
    )
})

export {
    getCurrentUser,
    updateProfile,
    updatePassword,
    changeTheme,
    deleteAccount,
    makeUserAdmin,
    getAllRegisteredUsers,
    getUserDetails,
    toggleUserSuspension,
    deleteUserAccount
}