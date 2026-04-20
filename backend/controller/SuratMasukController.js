const SuratMasuk = require("../models/SuratMasukModels");
const KlasifikasiSuratMasuk = require("../models/KlasifikasiSuratMasukModels");
const Disposisi = require("../models/disposisiModels");
const fs = require("fs");
const path = require("path");
const { Op } = require("sequelize");

// Tambah surat masuk
exports.create = async (req, res) => {
    try {
        console.log("File yang diupload:", req.file);
        console.log("req.body:", req.body);
        console.log("req.file:", req.file);
        //Kalau hasilnya undefined, maka memang tidak ada file yang diupload dari frontend.

        const {
            nomorSurat,
            // nomorAgenda, 
            pengirim,
            perihal,
            tglSurat,
            tglditerima,
            status,
            sifat,
            klasifikasiId, // ini ID dari klasifikasi yang dipilih user
            catatan
        } = req.body;

        const validStatus = ['Belum Dibaca', 'Sudah Dibaca'];
        if (status && !validStatus.includes(status)) {
            return res.status(400).json({ message: "Status tidak valid." });
        }
        // Validasi klasifikasiId
        const klasifikasi = await KlasifikasiSuratMasuk.findByPk(klasifikasiId);
        if (!klasifikasi) {
            return res.status(400).json({ message: "Klasifikasi tidak ditemukan." });
        }

        const filePDF = req.file ? req.file.filename : null;

        const surat = await SuratMasuk.create({
            nomorSurat,
            // nomorAgenda,  
            pengirim,
            perihal,
            tglSurat,
            tglditerima,
            status,
            sifat,
            klasifikasiId, // simpan ID klasifikasi
            catatan,
            filePDF
        });
        const freshSurat = await SuratMasuk.findByPk(surat.id);
        res.status(201).json({ message: "Surat masuk berhasil ditambahkan.", surat: freshSurat });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal menambahkan surat masuk." });
    }
};

// Ambil semua surat masuk
exports.getAll = async (req, res) => {
    try {
        const userRole = req.user?.role;

        // const whereClause = {};
        let whereCondition = {}; 

        // Hanya untuk kepalamuseum: tampilkan surat yang status-nya "Diajukan ke Kepala Museum"
        // if (userRole === "kepalamuseum") {
        //     whereCondition.status = {
        //         [Op.in]: ["Diajukan ke Kepala Museum", 'Didisposisi']
        //     };
        // }

        // Kepala Museum boleh lihat semua surat
        if (userRole === "kepalamuseum") {
            whereCondition = {}; // semua data
        }

        const surat = await SuratMasuk.findAll({
            where: whereCondition,
            order: [["id", "DESC"]],
            include: [{
                model: KlasifikasiSuratMasuk,
                attributes: ["id", "kodeklasifikasi", "namaklasifikasi"]
            },
            {
                model: Disposisi,
                attributes: [],
            }
        ],
        });
        res.status(200).json(surat);
          
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal mengambil data surat masuk." });
    }
};

// Ambil satu surat masuk berdasarkan ID dan ubah status bila dibuka oleh role tertentu
exports.getById = async (req, res) => {
    try {
        const { id } = req.params;

        // Asumsikan ada req.user.role dari middleware autentikasi
        const userRole = req.user?.role; // misal: 'kepalamuseum', 'carik', 'kaurtatalaksana'

        const surat = await SuratMasuk.findByPk(id, {
            include: {
                model: KlasifikasiSuratMasuk,
                attributes: ["id", "kodeklasifikasi", "namaklasifikasi"]
            }
        });

        if (!surat) {
            return res.status(404).json({ message: "Surat tidak ditemukan." });
        }

        // Jika surat belum dibaca dan user role termasuk kepalamuseum/carik/kaurtatalaksana, ubah status ke 'Sudah Dibaca'
        if (
            surat.status === 'Belum Dibaca' &&
            ['kepalamuseum', 'carik', 'kaurtatalaksana'].includes(userRole)
        ) {
            await surat.update({ status: 'Sudah Dibaca' });
        }

        res.status(200).json(surat);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal mengambil surat masuk." });
    }
};

exports.updateCatatan = async (req, res) => {
    try {
        const { id } = req.params;
        const { catatan } = req.body;

        const surat = await SuratMasuk.findByPk(id);
        if (!surat) {
            return res.status(404).json({ message: "Surat tidak ditemukan." });
        }

        surat.catatan = catatan;
        await surat.save();

        res.status(200).json({ message: "Catatan berhasil diperbarui.", catatan: surat.catatan });
    } catch (error) {
        console.error("Gagal memperbarui catatan:", error);
        res.status(500).json({ message: "Gagal memperbarui catatan." });
    }
};

// Edit surat masuk
exports.update = async (req, res) => {
    try {
        const { id } = req.params;

        const surat = await SuratMasuk.findByPk(id);
        if (!surat) {
            return res.status(404).json({ message: "Surat tidak ditemukan." });
        }

        const {
            nomorSurat,
            // nomorAgenda,
            pengirim,
            perihal,
            tglSurat,
            tglditerima,
            status,
            sifat,
            klasifikasiId,
            catatan
        } = req.body;

        const validStatus = ['Belum Dibaca', 'Sudah Dibaca', 'Didisposisi', "Diajukan ke Kepala Museum", "Diarsipkan"];
        if (status && !validStatus.includes(status)) {
            return res.status(400).json({ message: "Status tidak valid." });
        }

        let filePDF = surat.filePDF;
        if (req.file) {
            // Hapus file lama jika ada
            if (filePDF) {
                const oldPath = path.join(__dirname, "..", "uploads/suratmasuk", filePDF);
                if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
            }

            filePDF = req.file.filename;
        }

        await surat.update({
            nomorSurat,
            // nomorAgenda,
            pengirim,
            perihal,
            tglSurat,
            tglditerima,
            status,
            sifat,
            klasifikasiId,
            catatan,
            filePDF
        });

        res.status(200).json({ message: "Surat berhasil diperbarui.", surat });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal memperbarui surat masuk." });
    }
};

// Hapus surat masuk
exports.delete = async (req, res) => {
    try {
        const { id } = req.params;

        // 1. Cari surat
        const surat = await SuratMasuk.findByPk(id);
        if (!surat) {
            return res.status(404).json({ message: "Surat tidak ditemukan." });
        }

        // 2. Hapus semua disposisi yang terkait
        await Disposisi.destroy({ where: { suratMasukId: id } });

        // 3. Hapus file PDF jika ada
        if (surat.filePDF) {
            const fileName = path.basename(surat.filePDF); // prevent path traversal
            const filePath = path.join(__dirname, "..", "uploads", "suratmasuk", fileName);

            const uploadsDir = path.resolve(__dirname, "..", "uploads", "suratmasuk");
            const resolvedPath = path.resolve(filePath);

            if (resolvedPath.startsWith(uploadsDir) && fs.existsSync(resolvedPath)) {
                fs.unlinkSync(resolvedPath);
            } else {
                console.warn("Path file tidak aman atau file tidak ditemukan:", resolvedPath);
            }
        }

        // 4. Hapus data surat
        await surat.destroy();

        res.status(200).json({ message: "Surat dan data disposisi terkait berhasil dihapus." });
    } catch (error) {
        console.error("Gagal menghapus surat:", error);
        res.status(500).json({ message: "Gagal menghapus surat masuk." });
    }
};

exports.viewPDF = async (req, res) => {
    try {
        const { id } = req.params;
        const surat = await SuratMasuk.findByPk(id);

        if (!surat || !surat.filePDF) {
            return res.status(404).json({ message: "File tidak ditemukan." });
        }

        const filePath = path.join(__dirname, "..", "uploads/suratmasuk", surat.filePDF);
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ message: "File tidak tersedia di server." });
        }

        res.setHeader("Content-Type", "application/pdf");
        fs.createReadStream(filePath).pipe(res);
    } catch (error) {
        console.error("Gagal menampilkan PDF:", error);
        res.status(500).json({ message: "Gagal menampilkan file PDF." });
    }
};


exports.downloadPDF = async (req, res) => {
    try {
        const { id } = req.params;
        const surat = await SuratMasuk.findByPk(id);

        if (!surat || !surat.filePDF) {
            return res.status(404).json({ message: "File tidak ditemukan." });
        }

        const filePath = path.join(__dirname, "..", "uploads/suratmasuk", surat.filePDF);
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ message: "File tidak tersedia di server." });
        }

        res.download(filePath, surat.filePDF);
    } catch (error) {
        console.error("Gagal mengunduh PDF:", error);
        res.status(500).json({ message: "Gagal mengunduh file PDF." });
    }
};

// Di suratMasukController.js
exports.markAsRead = async (req, res) => {
    try {
        const id = req.params.id;
        const surat = await SuratMasuk.findByPk(id);
        if (!surat) return res.status(404).json({ message: "Surat tidak ditemukan" });

        surat.status = "Sudah Dibaca";
        await surat.save();

        res.json({ message: "Status diperbarui ke Sudah Dibaca", status: surat.status });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Gagal memperbarui status" });
    }
};

exports.markAsDisposisi = (req, res) => {
    updateStatusHandler(req, res, 'Didisposisi', "Status surat diperbarui menjadi 'Didisposisi'.");
};

// PATCH /api/suratmasuk/:id/status
exports.updateStatus = async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    try {
        const surat = await SuratMasuk.findByPk(id);
        if (!surat) return res.status(404).json({ message: "Surat tidak ditemukan" });

        await surat.update({ status });
        res.json({ message: "Status berhasil diperbarui" });
    } catch (error) {
        res.status(500).json({ message: "Gagal memperbarui status" });
    }
};

// GET /suratmasuk/notifikasi
exports.getNotifikasiSuratMasuk = async (req, res) => {
    try {
        const { role } = req.user;

        if (role !== 'kepalamuseum') {
            return res.status(403).json({ message: "Hanya Kepala Museum yang dapat melihat notifikasi ini." });
        }

        const suratMasuk = await SuratMasuk.findAll({
            where: { status: 'Diajukan ke Kepala Museum' },
            order: [['tglSurat', 'DESC']]
        });

        const notifications = suratMasuk.map((surat) => ({
            id: surat.id,
            message: `Surat Masuk dari ${surat.pengirim} perihal ${surat.perihal} telah diajukan ke Kepala Museum`,
            tanggal: surat.tglSurat,
        }));

        res.status(200).json({ count: notifications.length, notifications });

    } catch (error) {
        console.error("Gagal mengambil notifikasi surat masuk:", error);
        res.status(500).json({ message: "Gagal mengambil notifikasi surat masuk." });
    }
};