const { getSocketIO } = require('../socket');
const bcrypt = require("bcryptjs");
const Pengguna = require("../models/UserModels");
const Pegawai = require("../models/PegawaiModels"); // atau path yang sesuai
const jwt = require("jsonwebtoken");
const crypto = require('crypto');
const sendEmail = require('../utils/sendEmail');
const { Op } = require('sequelize');

exports.login = async (req, res) => {
    try {
        const { email, password } = req.body;
        // const user = await Pengguna.findOne({ where: { email } });
        const user = await Pengguna.findOne({
            where: { email },
            include: {
                model: Pegawai,
                attributes: ['id'] // cukup ambil id Pegawai saja
            }
        });
        

        if (!user) return res.status(400).json({ message: "Email tidak ditemukan" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ message: "Password salah" });

        user.status = "online";
        await user.save();

        console.log("LOGIN - user.pegawaiId:", user.pegawaiId);

        const token = jwt.sign({ 
            id: user.id, 
            email: user.email, 
            role: user.role,
            pegawaiId: user.pegawaiId
         },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        // Emit event ke client lain (opsional)
        const io = getSocketIO();
        io?.emit("userStatusChanged", { userId: user.id, status: "online" });

        res.json({
            message: "Login berhasil",
            token,
            user: {
                id: user.id,
                email: user.email,
                role: user.role,
                status: user.status,
                // pegawaiId: user.pegawaiId
                pegawaiId: user.Pegawai?.id || null

            }
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.logout = async (req, res) => {
    const { id } = req.user || {};
    if (!id) return res.status(401).json({ message: "Unauthorized" });

    try {
        const user = await Pengguna.findByPk(id);
        if (!user) return res.status(404).json({ message: "Pengguna tidak ditemukan" });

        user.status = "offline";
        await user.save();

        // Emit event ke client lain (opsional)
        const io = getSocketIO();
        io?.emit("userStatusChanged", { userId: user.id, status: "offline" });

        res.json({ message: "Logout berhasil" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


exports.getProfile = async (req, res) => {
    try {
        const penggunaId = req.user.id; // ambil dari token JWT

        if (!penggunaId) {
            return res.status(400).json({ message: "ID pengguna harus disertakan" });
        }

        const pengguna = await Pengguna.findByPk(penggunaId, {
            attributes: ["id", "email", "role", "avatar"],
            include: {
                model: Pegawai,
                attributes: ["id", "nama", "jabatan", "nip"],
                //ditambahkan
                required: false
            }
        });

        if (!pengguna) {
            return res.status(404).json({ message: "Pengguna tidak ditemukan" });
        }

        res.json(pengguna);
    } catch (error) {
        console.log("🔥 ERROR GET PROFILE =", error);
        res.status(500).json({ message: error.message });
    }
};

exports.forgotPassword = async (req, res) => {
    const { email } = req.body;

    try {
        const user = await Pengguna.findOne({ where: { email } });

        // Demi keamanan, selalu tampilkan pesan sukses meskipun email tidak ditemukan
        if (!user) {
            return res.status(200).json({ message: "Jika email terdaftar, link reset telah dikirim." });
        }

        // 1. Buat token
        const resetToken = jwt.sign({ id: user.id }, process.env.JWT_SECRET, { expiresIn: '15m' });

        // 2. Buat URL frontend untuk reset password
        const resetUrl = `http://localhost:5173/reset-password/${resetToken}`;

        // 3. Buat pesan email
        const message = `
        Anda menerima permintaan reset password. Klik link berikut untuk mengatur ulang password Anda:

        ${resetUrl}

        Jika Anda tidak meminta reset, abaikan email ini.
        `;

        // 4. Kirim email
        await sendEmail({
            to: user.email,
            subject: "Reset Password Permintaan",
            text: message
        });

        res.status(200).json({ message: "Jika email terdaftar, link reset telah dikirim." });
    } catch (error) {
        console.error("Error lupa password:", error);
        res.status(500).json({ message: "Terjadi kesalahan saat mengirim email reset password." });
    }
};

exports.resetPassword = async (req, res) => {
    const { token } = req.params;
    const { password } = req.body;

    try {
        // Verifikasi token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        const user = await Pengguna.findByPk(decoded.id);
        if (!user) return res.status(404).json({ message: "Pengguna tidak ditemukan" });

        // Hash password baru
        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        user.password = hashedPassword;
        await user.save();

        res.json({ message: "Password berhasil direset. Silakan login kembali." });

    } catch (error) {
        console.error("Reset Password Error:", error);
        res.status(400).json({ message: "Token tidak valid atau telah kedaluwarsa" });
    }
};
