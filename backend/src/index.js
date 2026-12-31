import { app } from "./app.js";
import config from "./config/config.js";
import connectDB from "./db/index.js";

connectDB().then(() => {
    app.listen(config.port, () => {
        console.log(`Server is runing on http://localhost:${config.port}`)
    })
}).catch((MongoDBError) => {
    console.log("MONGO db connection failed !!! ", MongoDBError);
})
