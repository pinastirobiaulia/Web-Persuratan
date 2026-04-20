const { Op, fn, col, where } = require('sequelize');
const { Pegawai, User, sequelize } = require('../models');
const Pengguna = require("../models/UserModels");

// Ambil semua pegawai
exports.getAllPegawai = async (req, res) => {
    try {
        const pegawai = await Pegawai.findAll();
        res.json(pegawai);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

// Ambil semua pegawai kecuali yang rolenya "kepalamuseum"
exports.getPegawaiTanpaKepalaMuseum = async (req, res) => {
    try {
        const pegawai = await Pegawai.findAll({
            include: [
                {
                    model: Pengguna,
                    attributes: ['role'],
                }
            ],
            where: {
                [Op.and]: [
                    where(fn('lower', col('jabatan')), {
                        [Op.ne]: 'kepalamuseum'
                    }),
                    { '$Pengguna.role$': { [Op.ne]: 'admin' } }
                ]
            }
        });

        res.json(pegawai);
    } catch (err) {
        console.error("Error getPegawaiTanpaKepalaMuseum:", err);
        res.status(500).json({ message: err.message });
    }
};

// Tambah pegawai baru
exports.createPegawai = async (req, res) => {
    try {
        console.log("Body yang diterima:", req.body);
        const { nama, nip, jabatan, email, notelp } = req.body;

        // Validasi format email
        const validator = require('email-validator');
        if (!validator.validate(email)) {
            return res.status(400).json({ message: "Format email tidak valid" });
        }

        // Validasi domain email
        const allowedDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'uad.ac.id', 'yourdomain.com'];
        const domain = email.split('@')[1];
        if (!allowedDomains.includes(domain)) {
            return res.status(400).json({ message: 'Domain email tidak diizinkan.' });
          }

        // Validasi nomor telepon harus angka
        const phoneRegex = /^[0-9]+$/;
        if (!phoneRegex.test(notelp)) {
            return res.status(400).json({ message: "Nomor telepon hanya boleh terdiri dari angka" });
        }
        
        const existingPegawai = await Pegawai.findOne({ where: { nip } });
        if (existingPegawai) {
            return res.status(409).json({ message: "NIP sudah digunakan" });
        }

        const newPegawai = await Pegawai.create({ nama, nip, jabatan, email, notelp });
        res.status(201).json(newPegawai);
    } catch (err) {
        console.error("Error saat create pegawai:", err);
        res.status(500).json({ message: err.message, errors: err.errors });
    }
};  

//Ambil pegawai berdasarkan id
exports.getPegawaiById = async (req, res) => {
    try {
        const pegawai = await Pegawai.findByPk(req.params.id);
        if (!pegawai) return res.status(404).json({ message: "Pegawai tidak ditemukan" });
        res.json(pegawai);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};


// Hapus pegawai berdasarkan id
exports.deletePegawai = async (req, res) => {
    try {
        const { id } = req.params;

        // Cari pegawai berdasarkan id dulu (optional, untuk cek ada atau tidak)
        const pegawai = await Pegawai.findByPk(id);
        if (!pegawai) {
            return res.status(404).json({ message: "Pegawai tidak ditemukan" });
        }

        // Cek apakah pegawai memiliki akun pengguna
        const user = await User.findOne({ where: { pegawaiId: id } });
        if (user) {
            return res.status(403).json({ message: "Pegawai masih memiliki akun pengguna" });
         }

        // Hapus pegawai
        await Pegawai.destroy({ where: { id } });

        res.json({ message: "Pegawai berhasil dihapus" });
    } catch (err) {
        console.error("Error saat hapus pegawai:", err);
        res.status(500).json({ message: err.message });
    }
};    

// Update pegawai berdasarkan id
exports.updatePegawai = async (req, res) => {
    try {
        const { id } = req.params;
        const { nama, nip, jabatan, email, notelp } = req.body;

        // Validasi format email
        const validator = require('email-validator');
        if (!validator.validate(email)) {
            return res.status(400).json({ message: "Format email tidak valid" });
         }

        // Validasi domain email
        const allowedDomains = ['gmail.com', 'yahoo.com', 'outlook.com', 'uad.ac.id', 'yourdomain.com'];
        const domain = email.split('@')[1];
        if (!allowedDomains.includes(domain)) {
            return res.status(400).json({ message: 'Domain email tidak diizinkan.' });
          }

        // Cari pegawai dulu
        const pegawai = await Pegawai.findByPk(id);
        if (!pegawai) {
            return res.status(404).json({ message: "Pegawai tidak ditemukan" });
        }

        // Cek apakah NIP sudah digunakan oleh pegawai lain
        const existingPegawai = await Pegawai.findOne({ where: { nip } });
        if (existingPegawai && existingPegawai.id !== parseInt(id)) {
            return res.status(409).json({ message: "NIP sudah digunakan oleh pegawai lain" });
        }

        // Update data pegawai
        await pegawai.update({ nama, nip, jabatan, email, notelp });

        res.json({ message: "Data pegawai berhasil diupdate", pegawai });
    } catch (err) {
        console.error("Error saat update pegawai:", err);
        res.status(500).json({ message: err.message });
    }
};

exports.getDataKepalaMuseum = async (req, res) => {
    try {
        const kepalamuseum = await Pegawai.findOne({
            where: sequelize.where(sequelize.fn('lower', sequelize.col('jabatan')), 'kepalamuseum')
        });

        if (!kepalamuseum) return res.status(404).json({ message: "Data Kepala Museum tidak ditemukan" });

        res.json(kepalamuseum);
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
};

exports.updateTTDKepalaMuseum = async (req, res) => {
    try {
        const kepalamuseum = await Pegawai.findOne({
            where: sequelize.where(sequelize.fn('lower', sequelize.col('jabatan')), 'kepalamuseum')
        });

        if (!kepalamuseum) return res.status(404).json({ message: "Data Kepala Museum tidak ditemukan" });

        if (!req.file) {
            return res.status(400).json({ message: "File tanda tangan tidak ditemukan" });
        }

        // Simpan nama file
        kepalamuseum.ttdkepalamuseum = req.file.filename;
        await kepalamuseum.save();

        res.json({ message: "Tanda tangan berhasil diunggah", file: kepalamuseum.ttdkepalamuseum });
    } catch (err) {
        res.status(500).json({ message: err.message });
    }
  };