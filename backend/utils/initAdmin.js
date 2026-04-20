// utils/initAdmin.js
const Pengguna = require('../models/UserModels');
const Pegawai = require('../models/PegawaiModels');
const bcrypt = require('bcryptjs');

const buatAdminDefault = async () => {
    try {
        const adminEmail = "admin@museum.go.id";

        const existingAdmin = await Pengguna.findOne({ where: { email: adminEmail } });
        if (existingAdmin) {
            console.log("✅ Admin default sudah tersedia.");
            return;
        }

        const pegawaiAdmin = await Pegawai.create({
            nama: "Administrator",
            nip: "0000000000",
            jabatan: "Admin Sistem"
        });

        const hashedPassword = await bcrypt.hash("Admin123", 10);

        await Pengguna.create({
            email: adminEmail,
            password: hashedPassword,
            role: "admin",
            pegawaiId: pegawaiAdmin.id,
            status: "offline"
        });

        console.log("✅ Admin default berhasil dibuat dengan email:", adminEmail);
    } catch (err) {
        console.error("❌ Gagal membuat admin default:", err.message);
    }
};

module.exports = buatAdminDefault;