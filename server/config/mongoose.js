let mongoose = require("mongoose");
mongoose.set("strictQuery", false);

module.exports = function () {
    // Set up MongoDb Connection
    let db = mongoose
        .connect(process.env.DB_URI, {
            useNewUrlParser: true,
        })
        .then(() => {
            console.log("MongoDB Connected Successfully!");
            require("../seed")();
        })
        .catch((e) => console.log("DB Connection Error: " + e));

    // Return DB Connection
    require("../models/User");
    return db;
};
