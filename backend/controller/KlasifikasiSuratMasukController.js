const KlasifikasiSuratMasuk = require("../models/KlasifikasiSuratMasukModels");

// GET all
exports.getAll = async (req, res) => {
    try {
        const klasifikasi = await KlasifikasiSuratMasuk.findAll();
        res.json(klasifikasi);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// POST /create
exports.create = async (req, res) => {
    try {
        const { kodeklasifikasi, namaklasifikasi } = req.body;

        const newKlasifikasi = await KlasifikasiSuratMasuk.create({
            kodeklasifikasi,
            namaklasifikasi
        });

        res.status(201).json(newKlasifikasi);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// PUT /update/:kodeklasifikasi
exports.update = async (req, res) => {
    try {
        const { id } = req.params;
        const { kodeklasifikasi } = req.body;
        const { namaklasifikasi } = req.body;

        const klasifikasi = await KlasifikasiSuratMasuk.findByPk(id);
        if (!klasifikasi) return res.status(404).json({ message: "Data tidak ditemukan" });

        klasifikasi.kodeklasifikasi = kodeklasifikasi;
        klasifikasi.namaklasifikasi = namaklasifikasi;
        await klasifikasi.save();

        res.json(klasifikasi);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};

// DELETE /delete/:kodeklasifikasi
exports.remove = async (req, res) => {
    try {
        const { id } = req.params;

        const deleted = await KlasifikasiSuratMasuk.destroy({
            where: { id }
        });

        if (!deleted) return res.status(404).json({ message: "Data tidak ditemukan" });

        res.json({ message: "Klasifikasi berhasil dihapus" });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
};