// middleware/roleMiddleware.js
const roleMiddleware = (...allowedRoles) => {
    return (req, res, next) => {
        const userRole = req.user?.role;

        console.log("ROLE MIDDLEWARE - userRole:", userRole);
        console.log("ROLE MIDDLEWARE - allowedRoles:", allowedRoles);


        if (!userRole) {
            return res.status(403).json({ message: "Role tidak ditemukan pada token" });
        }

        if (!allowedRoles.includes(userRole)) {
            return res.status(403).json({ message: `Akses ditolak untuk role: ${userRole}` });
        }

        next();
    };
};

module.exports = roleMiddleware;