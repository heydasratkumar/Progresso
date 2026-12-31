import { v2 as cloudinary } from "cloudinary";
import fs from "fs/promises";
import config from "../config/config.js";


cloudinary.config({
    cloud_name: config.cloudinaryCloudName,
    api_key: config.cloudinaryApiKey,
    api_secret: config.cloudinaryApiSecret
});

const uploadOnCloudinary = async (localFilePath) => {
    if (!localFilePath) return null;

    try {
        const response = await cloudinary.uploader.upload(
            localFilePath,
            {
                resource_type: "auto"
            }
        );

        return response;

    } catch (error) {
        console.error("Cloudinary upload failed:", error.message);
        return null;

    } finally {
        try {
            await fs.unlink(localFilePath);
        } catch (error) {
            if (error.code !== "ENOENT") {
                console.error("Local file cleanup failed:", error.message);
            }
        }
    }
};

export default uploadOnCloudinary;
