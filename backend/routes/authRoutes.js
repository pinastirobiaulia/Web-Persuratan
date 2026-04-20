const express = require('express');
const router = express.Router();
const authController = require('../controller/authController');
const verifyToken = require('../middleware/authMiddleware'); // jika kamu pakai middleware auth
const roleMiddleware = require("../middleware/roleMiddleware");

// Login
router.post('/login', authController.login);

// Logout (perlu token, jadi pakai middleware auth)
router.post('/logout', verifyToken, authController.logout);

// Ambil profil pengguna yang sedang login (pakai token)
router.get('/profile', verifyToken, authController.getProfile);

// Lupa Password
router.post('/forgot-password', authController.forgotPassword);
router.post('/reset-password/:token', authController.resetPassword);

module.exports = router;