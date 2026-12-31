import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import config from '../config/config.js';

const UserSchema = new mongoose.Schema(
    {
        username: {
            type: String,
            required: true,
            lowercase: true,
            unique: true,
            index: true,
            trim: true,
            minlength: [1, "Username must be at least 1 character long."],
            maxlength: [30, "Username must not exceed 30 characters."],
            match: [/^[a-zA-Z0-9_]{1,30}$/, "Username must contain only letters, numbers, and underscores."]
        },
        email: {
            type: String,
            required: true,
            lowercase: true,
            unique: true,
            trim: true,
            match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address."]
        },
        fullName: {
            type: String,
            required: true,
            trim: true
        },
        password: {
            type: String,
            required: true,
            trim: true,
            minlength: [6, "Password must be at least 6 characters long."]
        },
        role: {
            type: String,
            role: ["admin", "user"],
            default: "user"
        },
        refreshToken: {
            type: String,
            default: null
        },
        preferences: {
            theme: {
                type: String,
                default: "dark"
            }
        },
        profileImage: {
            url: {
                type: String,
                default: null
            },
            publicId: {
                type: String,
                default: null
            }
        },
        bio: {
            type: String,
            default: null,
            maxlength: [150, "Bio must not exceed 150 character"]
        },
        isSuspended: {
            type: Boolean,
            default: false
        }
    },
    {
        timestamps: true
    });

UserSchema.pre("save", async function () {
    if (!this.isModified("password")) return;
    this.password = await bcrypt.hash(this.password, 10);
});

UserSchema.methods.isPasswordCorrect = async function (password) {
    return await bcrypt.compare(password, this.password)
}

UserSchema.methods.generateAccessToken = function () {
    return jwt.sign({
        _id: this._id,
        username: this.username,
        email: this.email,
        fullName: this.fullName,
    }, config.accessTokenSecret, { expiresIn: config.accessTokenExpiry })
}

UserSchema.methods.generateRefreshToken = function () {
    return jwt.sign({
        _id: this._id
    }, config.refreshTokenSecret, { expiresIn: config.refreshTokenExpiry })
}


const User = mongoose.model("User", UserSchema)
export default User;