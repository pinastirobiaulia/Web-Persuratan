const bcrypt = require("bcryptjs");
const Pengguna = require("../models/UserModels");
const Pegawai = require("../models/PegawaiModels");

function isValidEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Fungsi untuk validasi password
function isValidPassword(password) {
    // Minimal 8 karakter, ada huruf besar, huruf kecil, dan angka
    const re = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/;
    return re.test(password);
}

exports.getAllPengguna = async (req, res) => {
    try {
        const pengguna = await Pengguna.findAll({
            include: [{ model: Pegawai, attributes: ["nama", "nip", "jabatan"] }],
        });
        res.json(pengguna);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.getRoles = async (req, res) => {
    try {
        // Mengambil nilai ENUM secara dinamis dari model Pengguna
        const roles = Pengguna.getAttributes().role.values;
        res.json(roles);
    } catch (error) {
        res.status(500).json({ message: "Terjadi kesalahan saat mengambil data role." });
    }
};

// Mengecek apakah ada pengguna dengan role 'admin'
exports.checkIfAdminExists = async (req, res) => {
    try {
        const admin = await Pengguna.findOne({ where: { role: 'admin' } });
        res.json({ exists: !!admin }); // true kalau ada, false kalau tidak
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.createPengguna = async (req, res) => {
    try {
        const { email, password, role, pegawaiId } = req.body;
        console.log("Input diterima:", req.body);
        console.log("Email valid:", isValidEmail(email));
        console.log("Password valid:", isValidPassword(password));
        console.log("PegawaiId:", pegawaiId);

        // Cek jika role admin sudah ada
        if (role === 'admin') {
            const existingAdmin = await Pengguna.findOne({ where: { role: 'admin' } });
            if (existingAdmin) {
                return res.status(400).json({ message: "Sudah ada admin. Tidak bisa menambahkan admin lain." });
            }
        }
        
        if (role !== 'admin' && !pegawaiId) {
            return res.status(400).json({ message: "Pegawai wajib diisi untuk pengguna non-admin" });
        }

        if (role === 'admin' && pegawaiId) {
            return res.status(400).json({ message: "Admin tidak boleh memiliki pegawai" });
        }

        if (!email || !password || !role || !pegawaiId) {
            return res.status(400).json({ message: "Email, password, role, dan pegawaiId wajib diisi" });
        }

        // Validasi format email
        if (!isValidEmail(email)) {
            return res.status(400).json({ message: "Format email tidak valid" });
        }

        if (!isValidPassword(password)) {
            return res.status(400).json({
                message: "Password harus minimal 8 karakter dan mengandung huruf besar, huruf kecil, dan angka"
            });
        }

        // ✅ Validasi role 
        const validRoles = Pengguna.getAttributes().role.values;
        if (!validRoles.includes(role)) {
            return res.status(400).json({ message: `Role tidak valid. Pilihan yang tersedia: ${validRoles.join(', ')}` });
        }

        // Cek apakah email sudah digunakan
        const existingUser = await Pengguna.findOne({ where: { email } });
        if (existingUser) {
            return res.status(400).json({ message: "Email sudah terdaftar" });
        }

        // Cek apakah pegawai ada
        const pegawai = await Pegawai.findByPk(pegawaiId);
        if (!pegawai) {
            return res.status(400).json({ message: "Pegawai tidak ditemukan" });
        }

        // Hash password dan simpan pengguna baru
        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await Pengguna.create({
            email,
            password: hashedPassword,
            role,
            pegawaiId,
            status: "offline",
        });

        res.status(201).json(newUser);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


//BAGIAN ADMIN
exports.updatePengguna = async (req, res) => {
    try {
        const { email, role } = req.body;
        const { id } = req.params;

        const pengguna = await Pengguna.findByPk(id);
        if (!pengguna) return res.status(404).json({ message: "Pengguna tidak ditemukan" });

        // if (role !== 'admin' && !pegawaiId) {
        //     return res.status(400).json({ message: "Pegawai wajib diisi untuk pengguna non-admin" });
        // }

        // if (role === 'admin' && pegawaiId) {
        //     return res.status(400).json({ message: "Admin tidak boleh memiliki pegawai" });
        // }

        // Validasi role jika role disertakan dalam request body
        if (role) {
            const validRoles = Pengguna.getAttributes().role.values;
            if (!validRoles.includes(role)) {
                return res.status(400).json({ message: `Role tidak valid. Pilihan yang tersedia: ${validRoles.join(', ')}` });
            }
        }
        
        pengguna.email = email || pengguna.email;
        pengguna.role = role || pengguna.role;

        await pengguna.save();

        res.json(pengguna);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.deletePengguna = async (req, res) => {
    try {
        const { id } = req.params;

        const pengguna = await Pengguna.findByPk(id);
        if (!pengguna) return res.status(404).json({ message: "Pengguna tidak ditemukan" });

        await pengguna.destroy();

        res.json({ message: "Pengguna berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

exports.updateProfile = async (req, res) => {
    try {
        const { nama, email, jabatan } = req.body;
        const penggunaId = req.user.id; // Pastikan middleware auth menambahkan req.user

        const pengguna = await Pengguna.findByPk(penggunaId, {
            include: Pegawai,
        });

        if (!pengguna) return res.status(404).json({ message: "Pengguna tidak ditemukan" });

        // Update data pegawai
        if (pengguna.Pegawai) {
            pengguna.Pegawai.nama = nama || pengguna.Pegawai.nama;
            pengguna.Pegawai.jabatan = jabatan || pengguna.Pegawai.jabatan;
            await pengguna.Pegawai.save();
        }

        // Update data pengguna
        pengguna.email = email || pengguna.email;

        // Jika ada file avatar baru diupload
        if (req.file) {
            pengguna.avatar = "/uploads/avatar/" + req.file.filename;
        }

        await pengguna.save();

        res.json({ message: "Profil berhasil diperbarui", pengguna });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getProfile = async (req, res) => {
    try {
        const pengguna = await Pengguna.findByPk(req.user.id, {
            include: Pegawai,
            attributes: ['email', 'avatar', 'role'],  // pilih field pengguna yang ingin ditampilkan
        });

        if (!pengguna) return res.status(404).json({ message: 'Pengguna tidak ditemukan' });

        res.json({
            nama: pengguna.Pegawai?.nama,
            email: pengguna.email,
            jabatan: pengguna.Pegawai?.jabatan,
            avatar: pengguna.avatar,
            role: pengguna.role,
        });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// UPDATE avatar pengguna (khusus hanya avatar)
exports.updateAvatar = async (req, res) => {
    try {
        const pengguna = await Pengguna.findByPk(req.user.id);

        if (!pengguna) {
            return res.status(404).json({ message: "Pengguna tidak ditemukan" });
        }

        if (!req.file) {
            return res.status(204).json({ message: "Tidak ada perubahan avatar" }); // Tidak perlu error
        }

        // Simpan avatar jika ada file
        pengguna.avatar = `/uploads/avatar/${req.file.filename}`;
        await pengguna.save();

        res.json({
            message: "Avatar berhasil diperbarui",
            avatar: pengguna.avatar,
        });
    } catch (error) {
        console.error("Error saat update avatar:", error);
        res.status(500).json({ message: "Terjadi kesalahan saat memperbarui avatar" });
    }
};

// Ubah password pengguna
exports.ubahPassword = async (req, res) => {
    try {
        const { oldPassword, newPassword } = req.body;

        // Validasi input
        if (!oldPassword || !newPassword) {
            return res.status(400).json({ message: "Password lama dan baru wajib diisi" });
        }

        // Validasi kekuatan password baru
        if (!isValidPassword(newPassword)) {
            return res.status(400).json({
                message: "Password baru minimal 8 karakter, mengandung huruf besar, huruf kecil, dan angka"
            });
        }

        const pengguna = await Pengguna.findByPk(req.user.id);
        if (!pengguna) {
            return res.status(404).json({ message: "Pengguna tidak ditemukan" });
        }

        // Cek apakah password lama cocok
        const passwordMatch = await bcrypt.compare(oldPassword, pengguna.password);
        if (!passwordMatch) {
            return res.status(400).json({ message: "Password lama salah" });
        }

        // Hash password baru dan simpan
        const hashedNewPassword = await bcrypt.hash(newPassword, 10);
        pengguna.password = hashedNewPassword;
        await pengguna.save();

        res.json({ message: "Password berhasil diubah" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

exports.getAvatar = async (req, res) => {
    try {
        const pengguna = await Pengguna.findByPk(req.user.id);

        if (!pengguna) {
            return res.status(404).json({ message: "Pengguna tidak ditemukan" });
        }
        res.json({ avatar: pengguna.avatar || null });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};