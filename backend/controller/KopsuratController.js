const KopSurat = require('../models/kopsuratModels');
const path = require('path');
const fs = require('fs');

exports.getAllKopSurat = async (req, res) => {
    const data = await KopSurat.findAll();
    res.json(data);
};

exports.getKopSuratById = async (req, res) => {
    const data = await KopSurat.findByPk(req.params.id);
    if (!data) return res.status(404).json({ message: 'Tidak ditemukan' });
    res.json(data);
};

exports.createKopSurat = async (req, res) => {
    try {
        console.log("BODY:", req.body);
        console.log("FILE:", req.file);
        const {
            namaPemerintahan,
            namaKecamatan,
            namaKalurahan,
            alamat,
            posnotelp,
            email,
            website
        } = req.body;

        // Cek apakah sudah ada kop surat dengan kombinasi unik ini benar jika semua data wajib dikirim
        // const existing = await KopSurat.findOne({
        //     where: {
        //         namaPemerintahan,
        //         namaKalurahan
        //     }
        // });
        const whereClause = {
            namaPemerintahan
        };

        // hanya tambahkan kalau ada nilainya
        if (namaKalurahan) {
            whereClause.namaKalurahan = namaKalurahan;
        }

        const existing = await KopSurat.findOne({
            where: whereClause
        });


        if (existing) {
            return res.status(400).json({ message: "Kop surat dengan nama pemerintahan dan kalurahan tersebut sudah ada." });
        }

        let logoFilename = null;
        if (req.file) {
            logoFilename = req.file.filename;
        }

        const newKop = await KopSurat.create({
            namaPemerintahan,
            namaKecamatan,
            namaKalurahan,
            alamat,
            posnotelp,
            email,
            website,
            logo: logoFilename
        });

        res.status(201).json(newKop);
    } catch (error) {
        console.error("Gagal membuat kop surat:", error);
        res.status(500).json({ message: "Terjadi kesalahan saat menyimpan kop surat" });
    }
};

exports.updateKopSurat = async (req, res) => {
    const data = await KopSurat.findByPk(req.params.id);
    if (!data) return res.status(404).json({ message: 'Tidak ditemukan' });

    const { namaPemerintahan, namaKecamatan, namaKalurahan, alamat, posnotelp, email, website } = req.body;
    let logo = data.logo;
    if (req.file) {
        if (logo) fs.unlinkSync(path.join(__dirname, '../uploads/kopsurat', logo));
        logo = req.file.filename;
    }

    await data.update({ namaPemerintahan, namaKecamatan, namaKalurahan, alamat, posnotelp, email, website, logo });
    res.json(data);
};

exports.deleteKopSurat = async (req, res) => {
    const data = await KopSurat.findByPk(req.params.id);
    if (!data) return res.status(404).json({ message: 'Tidak ditemukan' });

    if (data.logo) fs.unlinkSync(path.join(__dirname, '../uploads/kopsurat', data.logo));
    await data.destroy();
    res.json({ message: 'Data berhasil dihapus' });
};