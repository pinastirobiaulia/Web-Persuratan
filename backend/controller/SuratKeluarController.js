// controllers/SuratKeluarController.js
const { Op } = require("sequelize");
const path = require('path');
const fs = require('fs');
const SuratKeluar = require('../models/SuratKeluarModels');
const KlasifikasiSuratKeluar = require('../models/KlasifikasiSuratKeluarModels');
const Pegawai = require('../models/PegawaiModels');
const { PDFDocument } = require('pdf-lib');

function getBulanRomawi(bulan) {
    const romawi = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];
    return romawi[bulan - 1];
}

exports.createSuratKeluar = async (req, res) => {
    try {
        console.log("user login:", req.user); // dalam createSuratKeluar atau update
        const {
            lampiran, penerima, perihal,
            tglDibuat, tglSurat, sifat, isiSurat, klasifikasiId
        } = req.body;

        if (!req.file) {
            return res.status(400).json({ message: 'PDF belum dikirim.' });
        }

        const filePDF = req.file.filename;

        // Ambil info klasifikasi
        const klasifikasi = await KlasifikasiSuratKeluar.findByPk(klasifikasiId);
        const kodeKlasifikasi = klasifikasi?.kode || 'SK';

        const tgl = new Date(tglSurat);
        const bulanRomawi = getBulanRomawi(tgl.getMonth() + 1);
        const tahun = tgl.getFullYear();

        // Ambil surat keluar terakhir di bulan & tahun yang sama
        const awalBulan = new Date(tgl.getFullYear(), tgl.getMonth(), 1);
        const akhirBulan = new Date(tgl.getFullYear(), tgl.getMonth() + 1, 0);

        const lastSurat = await SuratKeluar.findOne({
            where: {
                tglSurat: {
                    [Op.between]: [awalBulan, akhirBulan]
                },
                nomorSurat: {
                    [Op.like]: `%/${kodeKlasifikasi}/${bulanRomawi}/${tahun}`
                }
            },
            order: [['createdAt', 'DESC']]
        });

        let nomorUrut = '001';
        if (lastSurat) {
            const match = lastSurat.nomorSurat.match(/^(\d{3})\//);
            if (match) {
                const lastNumber = parseInt(match[1]);
                nomorUrut = String(lastNumber + 1).padStart(3, '0');
            }
        }

        const nomorSurat = `${nomorUrut}/${kodeKlasifikasi}/${bulanRomawi}/${tahun}`;

        // Pastikan nomorSurat belum ada
        const existing = await SuratKeluar.findOne({ where: { nomorSurat } });
        if (existing) {
            return res.status(409).json({ message: 'Nomor surat sudah digunakan, silakan coba lagi.' });
        }

        const surat = await SuratKeluar.create({
            nomorSurat, lampiran, penerima, perihal,
            tglDibuat, tglSurat, sifat, klasifikasiId, isiSurat,
            filePDF,
            status: 'Diajukan ke Kepala Museum',
            createdBy: req.user.pegawaiId,
            updatedBy: req.user.pegawaiId
        });

        res.status(201).json(surat);
    } catch (err) {
        console.error("Error createSuratKeluar:", err);
        res.status(500).json({ message: 'Gagal menyimpan surat keluar.' });
    }
};

exports.getAllSuratKeluar = async (req, res) => {
    try {
        // Tentukan role yang boleh melihat semua surat
        const canViewAll = ['admin', 'kepalamuseum', 'carik'].includes(req.user.role);
        const whereClause = canViewAll
            ? {} // Lihat semua
            : { createdBy: req.user.pegawaiId }; // Hanya yang dibuat oleh pegawai ini

        const suratList = await SuratKeluar.findAll({
            where: whereClause,
            include: [{
                model: KlasifikasiSuratKeluar,
                as: 'klasifikasi'
            }],
            order: [['createdAt', 'DESC']]
        });
        res.json(suratList);
    } catch (err) {
        console.error("Error getAllSuratKeluar:", err);
        res.status(500).json({ message: 'Gagal mengambil data surat keluar.' });
    }
};

exports.approveSuratKeluar = async (req, res) => {
    try {
        // ✅ Hanya kepalamuseum yang boleh menyetujui
        if (req.user.role !== 'kepalamuseum') {
            return res.status(403).json({ message: 'Hanya Kepala Museum yang berwenang menyetujui surat keluar.' });
        }

        const { id } = req.params;
        if (!id) return res.status(400).json({ message: 'ID surat tidak diberikan.' });

        const surat = await SuratKeluar.findByPk(id);
        if (!surat) return res.status(404).json({ message: 'Surat tidak ditemukan.' });

        surat.status = 'Disetujui Kepala Museum';
        await surat.save();

        return res.status(200).json({ message: 'Surat berhasil disetujui.', surat });
    } catch (err) {
         console.error('Error approving surat keluar:', err);
        return res.status(500).json({ message: 'Terjadi kesalahan saat menyetujui surat.' });
    }
};

// 📌 Lihat surat keluar berdasarkan ID
exports.getSuratKeluarById = async (req, res) => {
    try {
        const surat = await SuratKeluar.findByPk(req.params.id, {
            include: [
                {
                    model: Pegawai,
                    as: 'dibuatOleh',
                    attributes: ['id', 'nama']
                },
                {
                    model: Pegawai,
                    as: 'diupdateOleh',
                    attributes: ['id', 'nama']
                },
                {
                    model: KlasifikasiSuratKeluar,
                    as: 'klasifikasi',
                    attributes: ['id', 'kodeklasifikasi', 'namaklasifikasi']
                }
            ]
        });
        if (!surat) {
            return res.status(404).json({ message: 'Surat tidak ditemukan' });
        }

        const { role, pegawaiId } = req.user;

        // ✅ Jika bukan kepalamuseum/admin/carik dan bukan pembuat surat, tolak akses
        const allowedRoles = ['admin', 'kepalamuseum', 'carik'];
        const canViewAll = allowedRoles.includes(role);

        if (!canViewAll && surat.createdBy !== pegawaiId) {
            return res.status(403).json({ message: 'Anda tidak berhak mengakses surat ini.' });
        }

        // Format tambahan untuk frontend jika diperlukan
        const formatted = {
            ...surat.toJSON(),
            kopSuratId: surat.kopSuratId,
            dibuatOleh: {
                id: surat.dibuatOleh?.id || null,
                nama: surat.dibuatOleh?.nama || '-',
                tanggal: surat.createdAt
            },
            diupdateOleh: {
                id: surat.diupdateOleh?.id || null,
                nama: surat.diupdateOleh?.nama || '-',
                tanggal: surat.updatedAt
            },
            klasifikasi: surat.klasifikasi
                ? {
                    id: surat.klasifikasi.id,
                    kode: surat.klasifikasi.kodeklasifikasi,
                    nama: surat.klasifikasi.namaklasifikasi
                }
                : {
                    id: null,
                    kode: '-',
                    nama: '-'
            }
        };

        res.json(formatted);
    } catch (err) {
            console.error("Gagal mengambil data surat keluar:", err.response?.data || err.message);
            setError("Data surat tidak ditemukan.");
        }
};

exports.updateSuratKeluar = async (req, res) => {
    try {
        const { id } = req.params;
        const surat = await SuratKeluar.findByPk(id);
        if (!surat) {
            return res.status(404).json({ message: 'Surat tidak ditemukan' });
        }

        const { role, pegawaiId } = req.user;

        // Jika role kepalamuseum, hanya bisa update status dan catatan
        if (role === 'kepalamuseum') {
            const { status, catatan } = req.body;
            if (!status) {
                return res.status(400).json({ message: 'Status harus disertakan.' });
            }

            // Validasi hanya "Disetujui" atau "Perlu Revisi" boleh dilakukan oleh kepalamuseum
            const allowedStatuses = ["Disetujui Kepala Museum", "Perlu Revisi"];
            if (!allowedStatuses.includes(status)) {
                return res.status(400).json({ message: 'Status tidak valid untuk Kepala Museum.' });
            }

            surat.status = status;
            surat.catatan = catatan || "";
            surat.updatedBy = pegawaiId;

            await surat.save();
            return res.json({ message: 'Status dan catatan berhasil diperbarui.', surat });
        }

        // ✅ Admin boleh edit semua, role lain hanya boleh edit surat yang dibuat sendiri
        const isAdmin = role === 'admin';
        const isPemilikSurat = surat.createdBy === pegawaiId;

        if (!isAdmin && !isPemilikSurat) {
            return res.status(403).json({ message: 'Anda tidak diizinkan mengedit surat ini.' });
        }

        const {
            lampiran, penerima, perihal,
            tglDibuat, tglSurat, sifat, isiSurat, klasifikasiId, status 
        } = req.body;

        if (req.file) {
            // Hapus file lama
            if (surat.filePDF) {
                const filePath = path.join(__dirname, '..', 'uploads', 'suratkeluar', surat.filePDF);
                if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
            }

            // Simpan file baru
            surat.filePDF = req.file.filename;
        }

        // Update field lainnya
        surat.lampiran = lampiran;
        surat.penerima = penerima;
        surat.perihal = perihal;
        surat.tglDibuat = tglDibuat;
        surat.tglSurat = tglSurat;
        surat.sifat = sifat;
        surat.isiSurat = isiSurat;
        surat.klasifikasiId = klasifikasiId;
        if (surat.status === "Perlu Revisi") {
            surat.status = "Diajukan Ulang";
        } else {
            // Jika status diberikan manual oleh admin
            surat.status = status || surat.status;
        }
        surat.updatedBy = req.user.pegawaiId;

        await surat.save();

        res.json({ message: 'Surat berhasil diperbarui.', surat });

    } catch (err) {
        console.error('Error updateSuratKeluar:', err);
        res.status(500).json({ message: 'Gagal mengedit surat keluar.' });
    }
};

// 📌 Hapus surat keluar
exports.deleteSuratKeluar = async (req, res) => {
    try {
        const surat = await SuratKeluar.findByPk(req.params.id);
        if (!surat) return res.status(404).json({ message: 'Surat tidak ditemukan' });

        if (surat.filePDF) {
            const filePath = path.join(__dirname, '..', 'uploads', 'suratkeluar', surat.filePDF);
            if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
        }

        await surat.destroy();
        res.json({ message: 'Surat berhasil dihapus.' });
    } catch (err) {
        console.error('Error deleteSuratKeluar:', err);
        res.status(500).json({ message: 'Gagal menghapus surat keluar.' });
    }
  };

// 📌 Melihat file PDF surat keluar
exports.viewSuratPDF = async (req, res) => {
    try {
        const surat = await SuratKeluar.findByPk(req.params.id);
        if (!surat || !surat.filePDF) {
            return res.status(404).json({ message: 'File surat tidak ditemukan' });
        }

        const filePath = path.join(__dirname, '..', 'uploads', 'suratkeluar', surat.filePDF);
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ message: 'File tidak tersedia di server' });
        }

        res.setHeader('Content-Type', 'application/pdf');
        fs.createReadStream(filePath).pipe(res);
    } catch (err) {
        console.error('Error viewSuratPDF:', err);
        res.status(500).json({ message: 'Gagal menampilkan file surat keluar.' });
    }
};

// 📌 Mengunduh file PDF surat keluar
exports.downloadSuratPDF = async (req, res) => {
    try {
        const surat = await SuratKeluar.findByPk(req.params.id);
        if (!surat || !surat.filePDF) {
            return res.status(404).json({ message: 'File surat tidak ditemukan' });
        }

        const filePath = path.join(__dirname, '..', 'uploads', 'suratkeluar', surat.filePDF);
        if (!fs.existsSync(filePath)) {
            return res.status(404).json({ message: 'File tidak tersedia di server' });
        }

        res.download(filePath, surat.filePDF);
    } catch (err) {
        console.error('Error downloadSuratPDF:', err);
        res.status(500).json({ message: 'Gagal mengunduh file surat keluar.' });
    }
};

exports.gabungPDF = async (req, res) => {
    try {
        const filePDF = req.files.filePDF[0]; // surat utama
        const fileLampiranArray = req.files.fileLampiran || [];

        const suratBytes = fs.readFileSync(filePDF.path);
        const suratDoc = await PDFDocument.load(suratBytes);

        const mergedPdf = await PDFDocument.create();

        // Tambahkan surat utama
        const suratPages = await mergedPdf.copyPages(suratDoc, suratDoc.getPageIndices());
        suratPages.forEach(page => mergedPdf.addPage(page));

        // Tambahkan lampiran
        for (const lampiran of fileLampiranArray) {
            const bytes = fs.readFileSync(lampiran.path);
            const lampiranDoc = await PDFDocument.load(bytes);
            const lampiranPages = await mergedPdf.copyPages(lampiranDoc, lampiranDoc.getPageIndices());
            lampiranPages.forEach(page => mergedPdf.addPage(page));
            fs.unlinkSync(lampiran.path); // hapus file lampiran
        }

        const mergedBytes = await mergedPdf.save();
        const mergedFilePath = path.join(__dirname, "../uploads/suratkeluar", `gabungan_${Date.now()}.pdf`);
        fs.writeFileSync(mergedFilePath, mergedBytes);

        fs.unlinkSync(filePDF.path); // hapus surat utama

        // Kirim path filename gabungan
        res.status(200).json({ message: "PDF digabung", file: path.basename(mergedFilePath) });

    } catch (err) {
        console.error("Gagal menggabungkan PDF:", err);
        res.status(500).json({ message: "Gagal menggabungkan PDF" });
    }
};


exports.generateNomorSurat = async (req, res) => {
    try {
        const { tglSurat, klasifikasiId } = req.body;

        if (!tglSurat || !klasifikasiId) {
            return res.status(400).json({ message: "Tanggal surat dan klasifikasi wajib diisi" });
        }

        const klasifikasi = await KlasifikasiSuratKeluar.findByPk(klasifikasiId);
        const kodeKlasifikasi = klasifikasi?.kode || 'SK';

        const tgl = new Date(tglSurat);
        const bulanRomawi = getBulanRomawi(tgl.getMonth() + 1);
        const tahun = tgl.getFullYear();

        const awalBulan = new Date(tgl.getFullYear(), tgl.getMonth(), 1);
        const akhirBulan = new Date(tgl.getFullYear(), tgl.getMonth() + 1, 0);

        const lastSurat = await SuratKeluar.findOne({
            where: {
                tglSurat: {
                    [Op.between]: [awalBulan, akhirBulan]
                },
                nomorSurat: {
                    [Op.like]: `%/${kodeKlasifikasi}/${bulanRomawi}/${tahun}`
                }
            },
            order: [['createdAt', 'DESC']]
        });

        let nomorUrut = '001';
        if (lastSurat) {
            const match = lastSurat.nomorSurat.match(/^(\d{3})\//);
            if (match) {
                const lastNumber = parseInt(match[1]);
                nomorUrut = String(lastNumber + 1).padStart(3, '0');
            }
        }

        const nomorSurat = `${nomorUrut}/${kodeKlasifikasi}/${bulanRomawi}/${tahun}`;
        res.json({ nomorSurat });

    } catch (err) {
        console.error("Gagal generate nomor surat:", err);
        res.status(500).json({ message: "Gagal generate nomor surat" });
    }
};

// GET /suratkeluar/notifikasi-kepalamuseum
exports.getNotifikasiSuratKeluarKepalaMuseum = async (req, res) => {
    try {
        const { role } = req.user;

        if (role !== 'kepalamuseum') {
            return res.status(403).json({ message: "Hanya Kepala Museum yang dapat melihat notifikasi ini." });
        }

        const suratKeluar = await SuratKeluar.findAll({
            where: { status: 'Diajukan ke Kepala Museum' },
            order: [['createdAt', 'DESC']]
        });

        const notifications = suratKeluar.map((surat) => ({
            id: surat.id,
            message: `Surat Keluar berjudul "${surat.judul}" telah diajukan untuk persetujuan.`,
            tanggal: surat.tanggalSurat,
        }));

        res.status(200).json({ count: notifications.length, notifications });
    } catch (error) {
        console.error("Gagal mengambil notifikasi surat keluar:", error);
        res.status(500).json({ message: "Gagal mengambil notifikasi surat keluar." });
    }
};

// GET /suratkeluar/notifikasi-revisi
exports.getNotifikasiSuratKeluarRevisi = async (req, res) => {
    try {
        const { pegawaiId } = req.user;

        const suratKeluar = await SuratKeluar.findAll({
            where: {
                status: 'Perlu Revisi',
                pegawaiId: pegawaiId
            },
            order: [['createdAt', 'DESC']]
        });

        const notifications = suratKeluar.map((surat) => ({
            id: surat.id,
            message: `Surat Keluar "${surat.judul}" memerlukan revisi.`,
            tanggal: surat.tanggalSurat,
        }));

        res.status(200).json({ count: notifications.length, notifications });
    } catch (error) {
        console.error("Gagal mengambil notifikasi surat keluar revisi:", error);
        res.status(500).json({ message: "Gagal mengambil notifikasi surat keluar." });
    }
};
