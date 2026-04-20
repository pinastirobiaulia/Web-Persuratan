const Disposisi = require("../models/disposisiModels");
const SuratMasuk = require("../models/SuratMasukModels");
const Pegawai = require("../models/PegawaiModels");
const KlasifikasiSuratMasuk = require("../models/KlasifikasiSuratMasukModels");
const { PDFDocument: PDFLibDocument } = require('pdf-lib');
const sendEmail = require("../utils/sendEmail");
const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

// Create a new disposisi (multi pegawai)
exports.createDisposisi = async (req, res) => {
    try {
        const {
            pegawaiId, // array of ID
            isi, // dari frontend = disposisi.isi
            tanggal,
            tindakandisposisi,
            suratMasukId,
        } = req.body;

        // Validasi surat
        const surat = await SuratMasuk.findByPk(suratMasukId);
        if (!surat) {
            return res.status(404).json({ message: "Surat Masuk tidak ditemukan." });
        }
    
        const existingDisposisi = await Disposisi.findAll({ where: { suratMasukId } });

        if (existingDisposisi.length > 0) {
            return res.status(400).json({ message: "Surat ini sudah memiliki disposisi. Gunakan fitur edit jika ingin mengubah." });
        }

        // Validasi pegawaiId harus array
        if (!Array.isArray(pegawaiId)) {
            return res.status(400).json({ message: "pegawaiId harus berupa array." });
        }

        const disposisiList = [];

        for (const id of pegawaiId) {
            const pegawai = await Pegawai.findByPk(id);

            if (!pegawai || (pegawai.jabatan?.toLowerCase() === 'kepalamuseum')) continue;

            const newDisposisi = await Disposisi.create({
                pegawaiId: id,
                status: "Belum Dibaca",
                isi,
                tanggal,
                tindakandisposisi,
                suratMasukId,
            });

            // ✅ Kirim email notifikasi ke pegawai
            if (pegawai.email) {
                const emailText = `
        Yth. ${pegawai.nama},
        
        Anda menerima disposisi baru dengan detail sebagai berikut:
        
        Pengirim Surat : ${surat.pengirim}
        Perihal        : ${surat.perihal}
        Isi Disposisi  : ${isi}
        Tindakan       : ${tindakandisposisi}
        Tanggal        : ${tanggal}
        
        Silakan periksa aplikasi untuk detail lebih lanjut.
        
        Salam,
        Sistem Informasi Persuratan Museum Muhammadiyah
                `;
                await sendEmail({
                    to: pegawai.email,
                    subject: `Disposisi Baru - ${surat.perihal}`,
                    text: emailText,
                });
            }

            disposisiList.push(newDisposisi);
        }
        
        if (disposisiList.length === 0) {
            return res.status(400).json({
                message: "Silakan pilih minimal satu pegawai untuk menerima disposisi",
            });
        }

        // Update status surat
        await surat.update({ status: "Didisposisi" });

        res.status(201).json({
            message: "Disposisi berhasil ditambahkan ke beberapa pegawai.",
            disposisi: disposisiList,
        });

    } catch (error) {
        console.error("Gagal membuat disposisi:", error);
        res.status(500).json({ message: "Gagal menambahkan disposisi.", error: error.message });
    }
};

// Get all disposisi
exports.getAllDisposisi = async (req, res) => {
    try {
        // Ambil role dan pegawaiId dari user yang login (dari token)
        const { role, pegawaiId } = req.user;

        // Logika penyaringan berdasarkan role
        const whereCondition = (role === "admin" || role === "kepalamuseum")
            ? {} // admin & kepalamuseum lihat semua data
            : { pegawaiId }; // selain itu hanya lihat milik sendiri

        const data = await Disposisi.findAll({
            where: whereCondition,
            include: [
                {
                    model: SuratMasuk,
                    as: "SuratMasuk",
                    attributes: ['id', "pengirim", "perihal"],
                },
                {
                    model: Pegawai,
                    as: "pegawai",
                    attributes: ["nama"],
                },
            ],
            order: [["tanggal", "DESC"]],
        });

        res.json(data);
    } catch (error) {
        console.error("Gagal mengambil disposisi:", error);
        res.status(500).json({ message: "Gagal mengambil data disposisi" });
    }
};

// Get disposisi untuk sebuah surat masuk (role-based)
exports.getDisposisiBySuratMasukId = async (req, res) => {
    try {
        const { suratMasukId } = req.params;
        const { role, pegawaiId } = req.user;

        let whereCondition = { suratMasukId };

        // Jika bukan admin/kepalamuseum, batasi ke disposisi yang ditujukan ke pegawai ini
        if (role !== 'admin' && role !== 'kepalamuseum') {
            whereCondition.pegawaiId = pegawaiId;
        }

        const disposisiList = await Disposisi.findAll({
            where: whereCondition,
            attributes: ['id', 'isi', 'tanggal', 'tindakandisposisi', 'pegawaiId'], // tambahkan pegawaiId di sini
            include: [
                {
                    model: Pegawai,
                    as: 'pegawai',
                    attributes: ['nama']
                },
                {
                    model: SuratMasuk,
                    as: 'SuratMasuk'
                }
            ],
            order: [['tanggal', 'DESC']],
        });

        res.status(200).json(disposisiList);
    } catch (error) {
        console.error("Error fetching disposisi by suratMasukId:", error);
        res.status(500).json({ message: "Gagal mengambil data disposisi.", error: error.message });
    }
};

// Update semua disposisi dari suratMasukId tertentu
exports.updateDisposisiBySuratMasuk = async (req, res) => {
    try {
        const { suratMasukId } = req.params;
        const {
            pegawaiId, // array
            isi,
            tanggal,
            tindakandisposisi
        } = req.body;

        // Validasi surat
        const surat = await SuratMasuk.findByPk(suratMasukId);
        if (!surat) {
            return res.status(404).json({ message: "Surat Masuk tidak ditemukan." });
        }

        // Validasi pegawaiId
        if (!Array.isArray(pegawaiId) || pegawaiId.length === 0) {
            return res.status(400).json({ message: "pegawaiId harus berupa array dan tidak boleh kosong." });
        }

        // Hapus semua disposisi lama untuk surat ini
        await Disposisi.destroy({ where: { suratMasukId } });

        // Buat disposisi baru
        const disposisiList = [];

        for (const id of pegawaiId) {
            const pegawai = await Pegawai.findByPk(id);

            // Lewati pegawai yang tidak ditemukan atau Kepala Museum
            if (!pegawai || (pegawai.jabatan?.toLowerCase() === 'kepalamuseum')) continue;

            const newDisposisi = await Disposisi.create({
                pegawaiId: id,
                status: "Belum Dibaca",
                isi,
                tanggal,
                tindakandisposisi,
                suratMasukId,
            });

            disposisiList.push(newDisposisi);
        }

        if (disposisiList.length === 0) {
            return res.status(400).json({
                message: "Tidak ada disposisi yang dibuat. Pegawai mungkin tidak valid atau adalah Kepala Museum.",
            });
        }

        // Update status surat
        await surat.update({ status: "Didisposisi" });

        res.status(200).json({
            message: "Disposisi berhasil diperbarui.",
            disposisi: disposisiList,
        });

    } catch (error) {
        console.error("Gagal update disposisi:", error);
        res.status(500).json({ message: "Gagal update disposisi.", error: error.message });
    }
};

// Delete all disposisi for a specific SuratMasuk ID (without deleting the SuratMasuk)
exports.deleteDisposisiBySuratMasukId = async (req, res) => {
    try {
        const { suratMasukId } = req.params;

        const disposisiList = await Disposisi.findAll({
            where: { suratMasukId },
        });

        if (disposisiList.length === 0) {
            return res.status(404).json({ message: "Tidak ada disposisi ditemukan untuk surat ini." });
        }

        // Hapus semua disposisi
        await Disposisi.destroy({ where: { suratMasukId } });

        // Setelah semua disposisi dihapus, kembalikan status surat jika perlu
        await SuratMasuk.update({ status: "Sudah Dibaca" }, {
            where: { id: suratMasukId }
        });

        res.status(200).json({ message: "Semua disposisi untuk surat ini berhasil dihapus." });
    } catch (error) {
        console.error("Gagal menghapus disposisi:", error);
        res.status(500).json({ message: "Gagal menghapus disposisi surat.", error: error.message });
    }
};

// Get disposisi untuk pegawai yang login
exports.getDisposisiByPegawaiId = async (req, res) => {
    try {
        console.log("REQ USER (pegawai):", req.user); 
        const { pegawaiId } = req.user;

        const data = await Disposisi.findAll({
            where: { pegawaiId },
            include: [
                {
                    model: SuratMasuk,
                    as: "SuratMasuk",
                    attributes: ["id", "pengirim", "perihal"],
                },
                {
                    model: Pegawai,
                    as: "pegawai",
                    attributes: ["nama"],
                },
            ],
            order: [["tanggal", "DESC"]],
        });

        res.json(data);
    } catch (error) {
        console.error("Gagal mengambil disposisi pegawai:", error);
        res.status(500).json({ message: "Gagal mengambil data disposisi pegawai." });
    }
};

exports.previewDisposisiPDF = async (req, res) => {
    try {
        const { suratMasukId } = req.params;

        const disposisiList = await Disposisi.findAll({
            where: { suratMasukId },
            include: [
                { model: Pegawai, as: 'pegawai' },
                { model: SuratMasuk, as: 'SuratMasuk' },
            ],
            order: [['tanggal', 'ASC']],
        });

        if (!disposisiList || disposisiList.length === 0) {
            return res.status(404).json({ message: "Tidak ada disposisi ditemukan untuk surat ini." });
        }

        const surat = disposisiList[0].SuratMasuk;

        const tempBuffer = [];
        const doc = new PDFDocument({ margin: 50 });
        doc.on('data', (chunk) => tempBuffer.push(chunk));
        doc.on('end', async () => {
            const finalDoc = await PDFLibDocument.create();
            const disposisiPDF = await PDFLibDocument.load(Buffer.concat(tempBuffer));
            const [page1] = await finalDoc.copyPages(disposisiPDF, [0]);
            finalDoc.addPage(page1);

            // Tambahkan file PDF surat masuk jika ada
            if (surat.filePDF) {
                const filePath = path.join(__dirname, "..", "uploads/suratmasuk", surat.filePDF);
                if (fs.existsSync(filePath)) {
                    const suratBuffer = fs.readFileSync(filePath);
                    const suratDoc = await PDFLibDocument.load(suratBuffer);
                    const pages = await finalDoc.copyPages(suratDoc, suratDoc.getPageIndices());
                    pages.forEach((p) => finalDoc.addPage(p));
                }
            }

            const mergedPdfBytes = await finalDoc.save();
            res.setHeader('Content-Disposition', `inline; filename=disposisi-preview-${surat.id}.pdf`);
            res.setHeader('Content-Type', 'application/pdf');
            res.send(Buffer.from(mergedPdfBytes));
        });

        // Judul
        doc.fontSize(16).text("LEMBAR DISPOSISI", { align: 'center' });
        doc.moveDown();

        // Tabel Info Surat
        const startY = doc.y;
        const tableTop = startY;
        const left = doc.page.margins.left;
        const width = 500;
        const rowHeight = 20;

        const infoSurat = [
            ["Nomor Surat", surat.nomorSurat],
            ["Pengirim", surat.pengirim],
            ["Perihal", surat.perihal],
            ["Tanggal", new Date(surat.tglSurat).toLocaleDateString("id-ID")]
        ];

        infoSurat.forEach((row, i) => {
            const y = tableTop + i * rowHeight;
            doc
                .rect(left, y, width, rowHeight)
                .stroke()
                .font("Helvetica-Bold").fontSize(11).text(row[0], left + 5, y + 5, { width: 150 })
                .font("Helvetica").text(row[1], left + 160, y + 5, { width: 340 });
        });

        doc.moveDown(2);

        // Header tabel disposisi
        const colWidths = [30, 130, 80, 150, 100];
        const colHeaders = ["No", "Kepada", "Tanggal", "Isi", "Tindakan"];
        const tableStartY = doc.y + 10;

        let currentY = tableStartY;

        // Draw header row
        let x = left;
        doc.font("Helvetica-Bold").fontSize(10);
        for (let i = 0; i < colHeaders.length; i++) {
            doc
                .rect(x, currentY, colWidths[i], rowHeight)
                .stroke()
                .text(colHeaders[i], x + 2, currentY + 5, { width: colWidths[i] - 4 });
            x += colWidths[i];
        }

        currentY += rowHeight;
        doc.font("Helvetica");

        disposisiList.forEach((disp, idx) => {
            x = left;

            // Nilai setiap kolom
            const row = [
                `${idx + 1}`,
                disp.pegawai?.nama || "-",
                new Date(disp.tanggal).toLocaleDateString("id-ID"),
                disp.isi,
                disp.tindakandisposisi
            ];

            // Hitung tinggi teks setiap kolom
            const heights = row.map((text, i) =>
                doc.heightOfString(text, { width: colWidths[i] - 4 })
            );

            // Ambil tinggi maksimum untuk row ini
            const maxRowHeight = Math.max(...heights) + 10;

            // Gambar kotak & teks
            for (let i = 0; i < row.length; i++) {
                doc
                    .rect(x, currentY, colWidths[i], maxRowHeight)
                    .stroke()
                    .text(row[i], x + 2, currentY + 5, {
                        width: colWidths[i] - 4,
                        height: maxRowHeight - 10
                    });
                x += colWidths[i];
            }

            currentY += maxRowHeight;
        });

        doc.end();
    } catch (error) {
        console.error("Gagal preview PDF disposisi:", error);
        res.status(500).json({ message: "Gagal membuat file PDF preview.", error: error.message });
    }
};

exports.downloadDisposisiPDF = async (req, res) => {
    try {
        const { suratMasukId } = req.params;

        const disposisiList = await Disposisi.findAll({
            where: { suratMasukId },
            include: [
                { model: Pegawai, as: 'pegawai' },
                { model: SuratMasuk, as: 'SuratMasuk' },
            ],
            order: [['tanggal', 'ASC']],
        });

        if (!disposisiList || disposisiList.length === 0) {
            return res.status(404).json({ message: "Tidak ada disposisi ditemukan untuk surat ini." });
        }

        const surat = disposisiList[0].SuratMasuk;

        // Buat dokumen PDFKit sebagai buffer
        const tempBuffer = [];
        const doc = new PDFDocument({ margin: 50 });
        doc.on('data', (chunk) => tempBuffer.push(chunk));
        doc.on('end', async () => {
            const finalDoc = await PDFLibDocument.create();
            const disposisiPDF = await PDFLibDocument.load(Buffer.concat(tempBuffer));
            const [page1] = await finalDoc.copyPages(disposisiPDF, [0]);
            finalDoc.addPage(page1);

            // Tambahkan file PDF surat masuk jika ada
            if (surat.filePDF) {
                const filePath = path.join(__dirname, "..", "uploads/suratmasuk", surat.filePDF);
                if (fs.existsSync(filePath)) {
                    const suratBuffer = fs.readFileSync(filePath);
                    const suratDoc = await PDFLibDocument.load(suratBuffer);
                    const pages = await finalDoc.copyPages(suratDoc, suratDoc.getPageIndices());
                    pages.forEach((p) => finalDoc.addPage(p));
                }
            }

            const mergedPdfBytes = await finalDoc.save();
            // ✅ Di sini perbedaannya: pakai `attachment` untuk download
            res.setHeader('Content-Disposition', `attachment; filename=disposisi-${surat.id}.pdf`);
            res.setHeader('Content-Type', 'application/pdf');
            res.send(Buffer.from(mergedPdfBytes));
        });

        // Judul
        doc.fontSize(16).text("LEMBAR DISPOSISI", { align: 'center' });
        doc.moveDown();

        const startY = doc.y;
        const tableTop = startY;
        const left = doc.page.margins.left;
        const width = 500;
        const rowHeight = 20;

        const infoSurat = [
            ["Nomor Surat", surat.nomorSurat],
            ["Pengirim", surat.pengirim],
            ["Perihal", surat.perihal],
            ["Tanggal", new Date(surat.tglSurat).toLocaleDateString("id-ID")]
        ];

        infoSurat.forEach((row, i) => {
            const y = tableTop + i * rowHeight;
            doc
                .rect(left, y, width, rowHeight)
                .stroke()
                .font("Helvetica-Bold").fontSize(11).text(row[0], left + 5, y + 5, { width: 150 })
                .font("Helvetica").text(row[1], left + 160, y + 5, { width: 340 });
        });

        doc.moveDown(2);

        const colWidths = [30, 130, 80, 150, 100];
        const colHeaders = ["No", "Kepada", "Tanggal", "Isi", "Tindakan"];
        const tableStartY = doc.y + 10;

        let currentY = tableStartY;

        let x = left;
        doc.font("Helvetica-Bold").fontSize(10);
        for (let i = 0; i < colHeaders.length; i++) {
            doc
                .rect(x, currentY, colWidths[i], rowHeight)
                .stroke()
                .text(colHeaders[i], x + 2, currentY + 5, { width: colWidths[i] - 4 });
            x += colWidths[i];
        }

        currentY += rowHeight;
        doc.font("Helvetica");

        disposisiList.forEach((disp, idx) => {
            x = left;

            // Nilai setiap kolom
            const row = [
                `${idx + 1}`,
                disp.pegawai?.nama || "-",
                new Date(disp.tanggal).toLocaleDateString("id-ID"),
                disp.isi,
                disp.tindakandisposisi
            ];

            // Hitung tinggi teks setiap kolom
            const heights = row.map((text, i) =>
                doc.heightOfString(text, { width: colWidths[i] - 4 })
            );

            // Ambil tinggi maksimum untuk row ini
            const maxRowHeight = Math.max(...heights) + 10;

            // Gambar kotak & teks
            for (let i = 0; i < row.length; i++) {
                doc
                    .rect(x, currentY, colWidths[i], maxRowHeight)
                    .stroke()
                    .text(row[i], x + 2, currentY + 5, {
                        width: colWidths[i] - 4,
                        height: maxRowHeight - 10
                    });
                x += colWidths[i];
            }

            currentY += maxRowHeight;
        });

        doc.end();
    } catch (error) {
        console.error("Gagal membuat PDF:", error);
        res.status(500).json({ message: "Gagal membuat file PDF.", error: error.message });
    }
};

// GET /disposisi/notifikasi
exports.getDisposisiNotifikasi = async (req, res) => {
    try {
        const { pegawaiId } = req.user;

        const unreadDisposisi = await Disposisi.findAll({
            where: {
                pegawaiId,
                status: 'Belum Dibaca'
            },
            include: [
                {
                    model: SuratMasuk,
                    as: "SuratMasuk",
                    attributes: ['id', 'pengirim', 'perihal', 'tglSurat']
                }
            ],
            order: [["tanggal", "DESC"]]
        });

        // Map ke bentuk notifikasi sederhana
        const notifications = unreadDisposisi.map(disposisi => ({
            id: disposisi.id,
            suratMasukId: disposisi.suratMasukId,
            message: `Disposisi dari ${disposisi.SuratMasuk.pengirim}: ${disposisi.SuratMasuk.perihal}`,
            tanggal: disposisi.tanggal
        }));

        res.status(200).json({
            count: notifications.length,
            notifications
        });
    } catch (error) {
        console.error("Gagal mengambil notifikasi disposisi:", error);
        res.status(500).json({ message: "Gagal mengambil notifikasi disposisi." });
    }
};

exports.tandaiDisposisiSudahDibaca = async (req, res) => {
    try {
        const { id } = req.params;
        const { pegawaiId } = req.user;

        const disposisi = await Disposisi.findOne({
            where: {
                id,
                pegawaiId, // pastikan hanya disposisi milik user yang bisa diubah
            },
        });

        if (!disposisi) {
            return res.status(404).json({ message: "Disposisi tidak ditemukan." });
        }

        // await disposisi.update({ status: "Sudah Dibaca" });
        // ✅ Cek apakah status masih "Belum Dibaca"
        if (disposisi.status === "Belum Dibaca") {
            await disposisi.update({ status: "Sudah Dibaca" });
            return res.status(200).json({ message: "Disposisi ditandai sebagai sudah dibaca." });
        }

        // ❌ Jika status sudah "Selesai" atau "Sudah Dibaca", jangan ubah
        return res.status(200).json({ message: "Status disposisi tidak diubah karena sudah dibaca atau selesai." });


        // res.status(200).json({ message: "Disposisi ditandai sebagai sudah dibaca." });
    } catch (error) {
        console.error("Gagal update status disposisi:", error);
        res.status(500).json({ message: "Gagal update status disposisi." });
    }
};

// PATCH /disposisi/:id/status
exports.updateStatusDisposisi = async (req, res) => {
    try {
        const { id } = req.params;

        // Saat periksa, langsung set ke "Selesai"
        const disposisi = await Disposisi.findByPk(id);
        if (!disposisi) {
            return res.status(404).json({ message: "Disposisi tidak ditemukan." });
        }

        await disposisi.update({ status: "Selesai" });

        res.status(200).json({ message: "Status disposisi diperbarui menjadi Selesai." });
    } catch (error) {
        console.error("Gagal update status disposisi:", error);
        res.status(500).json({ message: "Gagal update status disposisi." });
    }
};