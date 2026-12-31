import config from "../config/config.js";
import mongoose from 'mongoose'
import { DB_NAME } from "../constant.js";
import dns from 'dns'
dns.setServers(['1.1.1.1',
    '8.8.8.8',])

const connectDB = async () => {
    try {
        const connectionInstance = await mongoose.connect(`${config.mongodbURI}/${DB_NAME}`);
        console.log(`\nMongoDB connected !! DB HOST: ${connectionInstance.connection.host}`);
    } catch (error) {
        console.log("MONGODB connection FAILED ", error);
        process.exit(1)
    }
}

export default connectDB