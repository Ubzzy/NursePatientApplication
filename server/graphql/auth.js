const User = require("../models/User");
const jwt = require("jsonwebtoken");
module.exports.authorization = async function (req, res, next) {
    
    try {
        if (req.headers.authorization) {
            let token = req.headers.authorization.split(" ")[1];
            let val = jwt.verify(token, process.env.SECRET_KEY);
            
            const user = await User.findById(val._id).exec();
            req.user = user || undefined;
            return next();
        } else {
            next();
            // return res.status(500).send("Not authorized!");
        }
    } catch (e) {
        // An old or invalid token: carry on as a logged-out visitor
        next();
    }

};