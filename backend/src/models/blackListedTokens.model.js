import mongoose from 'mongoose'

const BlackListedTokens = new mongoose.Schema(
    {
        refreshTokenId: {
            type: String,
            required: true,
            trim: true
        },
        accessTokenId: {
            type: String,
            required: true,
            trim: true
        },
        userId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true
        }
    },
    {
        timestamps: true
    }
)
const BLT = mongoose.model("BLT", BlackListedTokens);

export default BLT;