// middleware/authMiddleware.js
require("dotenv").config(); // pastikan ini ada
const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({ message: "Token tidak ditemukan" });
    }

    const token = authHeader.split(" ")[1];

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET); // ✅ konsisten
        // console.log("🔥 TOKEN DECODED =", decoded); 
        req.user = decoded;
        // req.user = { id: decoded.id }; // penting!
        next();
    } catch (error) {
        res.status(401).json({ message: "Token tidak valid" });
    }
};

module.exports = authMiddleware;