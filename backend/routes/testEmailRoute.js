// routes/testEmailRoute.js
const express = require('express');
const router = express.Router();
const sendEmail = require('../utils/sendEmail'); // Pastikan path ini sesuai

router.get('/test-email', async (req, res) => {
    try {
        await sendEmail({
            email: 'pinastirobiaulia@gmail.com', // ganti dengan email kamu untuk testing
            subject: 'Tes Email dari Sistem Persuratan',
            message: 'Ini adalah email uji coba dari sistem Anda.'
        });
        res.send("✅ Email berhasil dikirim.");
    } catch (err) {
        console.error("❌ Gagal mengirim email:", err);
        res.status(500).send("Gagal mengirim email: " + err.message);
    }
});

module.exports = router;
