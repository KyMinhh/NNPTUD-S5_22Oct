let { Response } = require('./responseHandler')
let jwt = require("jsonwebtoken")
let users = require('../schemas/users')

module.exports = {
    Authentication: async function (req, res, next) {
        let token = req.headers.authorization ? req.headers.authorization : req.cookies.token;
        if (token && token.startsWith("Bearer")) {
            token = token.split(" ")[1];
            try {
                // jwt.verify will throw error if token is invalid or expired
                const decoded = jwt.verify(token, process.env.JWT_SECRET || "NNPTUD");
                
                // Check expiration (exp is in seconds, Date.now() is in milliseconds)
                const currentTime = Math.floor(Date.now() / 1000);
                if (decoded.exp && decoded.exp < currentTime) {
                    return Response(res, 403, false, "Token da het han, vui long dang nhap lai");
                }
                
                req.userId = decoded._id;
                next();
            } catch (error) {
                // Token invalid, expired, or malformed
                return Response(res, 403, false, "Token khong hop le hoac da het han");
            }
        } else {
            Response(res, 403, false, "Vui long dang nhap");
        }
    },
    Authorization: function (...roleRequire) {
        return async function (req, res, next) {
            let userId = req.userId;
            let user = await users.findById(userId).populate({
                path: 'role',
                select: 'name'
            });
            let role = user.role.name;
            if(roleRequire.includes(role)){
                next();
            }else{
                Response(res, 403, false, "ban khong du quyen");
            }
        }
    }
}